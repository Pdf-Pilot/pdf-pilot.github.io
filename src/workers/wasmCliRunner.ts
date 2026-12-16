import { resolveAssetDir } from '../utils/assets';
import { createJobId } from './workerClient';
import type { JobHandle } from './types';

export interface VirtualFileInput {
  name: string;
  data: Uint8Array | ArrayBuffer;
}

export interface VirtualFileOutput {
  name: string;
  data: Uint8Array;
}

export interface WasmCliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  files: VirtualFileOutput[];
}

type EngineKind = 'qpdf' | 'ghostscript';

const ENGINE_CONFIG: Record<
  EngineKind,
  { dir: string; coreJs: string; wasm: string; factoryName: string }
> = {
  qpdf: {
    dir: 'engines/qpdf',
    coreJs: 'qpdf-core.js',
    wasm: 'qpdf-core.wasm',
    factoryName: 'createQpdfCore',
  },
  ghostscript: {
    dir: 'engines/ghostscript',
    coreJs: 'gs-core.js',
    wasm: 'gs-core.wasm',
    factoryName: 'createGhostscriptCore',
  },
};

const wasmCache: Partial<Record<EngineKind, ArrayBuffer>> = {};

async function loadWasmBytes(engine: EngineKind): Promise<ArrayBuffer> {
  const cached = wasmCache[engine];
  if (cached) return cached;
  const cfg = ENGINE_CONFIG[engine];
  const baseUrl = resolveAssetDir(cfg.dir);
  const wasmUrl = new URL(cfg.wasm, baseUrl).href;
  const res = await fetch(wasmUrl);
  if (!res.ok) {
    throw new Error(
      `Failed to load ${engine} WebAssembly (${res.status} ${res.statusText}).`
    );
  }
  const buf = await res.arrayBuffer();
  wasmCache[engine] = buf;
  return buf;
}

const CLI_WORKER_SOURCE = String.raw`
"use strict";
self.onmessage = async (event) => {
  const { jobId, engine, factoryName, coreJsUrl, wasmBytes, args, files, outputs, collectDirs, dirs } = event.data;
  const stdout = [];
  const stderr = [];
  const recentLogs = [];

  const sendLog = (stream, message) => {
    const text = String(message ?? "");
    recentLogs.push(stream + ": " + text);
    if (recentLogs.length > 80) recentLogs.shift();
    if (stream === "stdout") stdout.push(text);
    else stderr.push(text);
    self.postMessage({ type: "log", jobId, stream, message: text });
  };

  const ensureParent = (FS, p) => {
    const idx = p.lastIndexOf("/");
    if (idx <= 0) return;
    try { FS.mkdirTree(p.slice(0, idx)); } catch (_) {}
  };

  const walkFiles = (FS, root) => {
    const out = [];
    const walk = (dir) => {
      let names;
      try { names = FS.readdir(dir); } catch (_) { return; }
      for (const name of names) {
        if (name === "." || name === "..") continue;
        const full = dir === "/" ? "/" + name : dir.replace(/\/$/, "") + "/" + name;
        let stat;
        try { stat = FS.stat(full); } catch (_) { continue; }
        if (FS.isDir(stat.mode)) walk(full);
        else if (FS.isFile(stat.mode)) out.push(full);
      }
    };
    walk(root);
    return out;
  };

  let core = null;
  try {
    importScripts(coreJsUrl);
    const factory = self[factoryName];
    if (typeof factory !== "function") {
      throw new Error("Factory " + factoryName + " not found in " + coreJsUrl);
    }

    const opts = {
      wasmBinary: new Uint8Array(wasmBytes),
      locateFile: (name) => new URL(name, coreJsUrl).href,
      print: (m) => sendLog("stdout", m),
      printErr: (m) => sendLog("stderr", m)
    };
    if (engine === "qpdf") {
      opts.thisProgram = "qpdf";
      opts.noInitialRun = true;
    }

    core = await factory(opts);

    for (const dir of dirs || []) {
      try { core.FS.mkdirTree(dir); } catch (_) {}
    }
    for (const file of files || []) {
      ensureParent(core.FS, file.name);
      core.FS.writeFile(file.name, new Uint8Array(file.data));
    }

    let exitCode = 0;
    try {
      const value = core.callMain(args);
      if (typeof value === "number") exitCode = value;
    } catch (error) {
      if (typeof error?.status === "number") exitCode = error.status;
      else throw error;
    }

    const names = new Set(outputs || []);
    for (const dir of collectDirs || []) {
      for (const name of walkFiles(core.FS, dir)) names.add(name);
    }
    const resultFiles = [];
    for (const name of names) {
      try {
        const bytes = core.FS.readFile(name);
        const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
        resultFiles.push({ name, data: copy });
      } catch (_) {}
    }

    if (exitCode !== 0 && !(engine === "qpdf" && exitCode === 3 && resultFiles.length > 0)) {
      const detail = recentLogs.length ? "\n" + recentLogs.slice(-20).join("\n") : "";
      throw new Error(engine + " exited with code " + exitCode + detail);
    }

    const transfer = resultFiles.map((f) => f.data);
    self.postMessage({
      type: "done",
      jobId,
      exitCode,
      stdout: stdout.join("\n"),
      stderr: stderr.join("\n"),
      files: resultFiles
    }, transfer);
  } catch (error) {
    const msg = error?.message || String(error || "WASM worker failed.");
    const isOom = /out of memory|cannot enlarge memory|oom/i.test(msg);
    self.postMessage({
      type: "error",
      jobId,
      message: msg,
      isOom
    });
  }
};
`;

export function runWasmCliJob(
  engine: EngineKind,
  args: string[],
  options: {
    files?: VirtualFileInput[];
    outputs?: string[];
    collectDirs?: string[];
    dirs?: string[];
    onProgress?: (progress: number, message?: string) => void;
    onLog?: (stream: 'stdout' | 'stderr', message: string) => void;
  } = {}
): JobHandle<WasmCliResult> {
  const jobId = createJobId(engine);
  let worker: Worker | null = null;
  let settled = false;
  let rejectFn: ((err: Error) => void) | null = null;

  const cleanup = () => {
    if (worker) {
      worker.terminate();
      worker = null;
    }
  };

  const promise = (async () => {
    options.onProgress?.(10, `Loading ${engine.toUpperCase()} WebAssembly...`);
    const wasmMaster = await loadWasmBytes(engine);
    if (settled) {
      const err = new Error('Cancelled by user.');
      err.name = 'AbortError';
      throw err;
    }
    options.onProgress?.(35, `Running ${engine.toUpperCase()}...`);

    const cfg = ENGINE_CONFIG[engine];
    const baseUrl = resolveAssetDir(cfg.dir);
    const coreJsUrl = new URL(cfg.coreJs, baseUrl).href;

    const transfer: Transferable[] = [];
    const clonedWasm = wasmMaster.slice(0);
    transfer.push(clonedWasm);

    const files = (options.files ?? []).map((f) => {
      const copy =
        f.data instanceof Uint8Array
          ? f.data.buffer.slice(f.data.byteOffset, f.data.byteOffset + f.data.byteLength)
          : f.data.slice(0);
      transfer.push(copy);
      return { name: f.name, data: copy };
    });

    return await new Promise<WasmCliResult>((resolve, reject) => {
      rejectFn = reject;
      const blobUrl = URL.createObjectURL(
        new Blob([CLI_WORKER_SOURCE], { type: 'text/javascript' })
      );
      worker = new Worker(blobUrl);
      URL.revokeObjectURL(blobUrl);

      let pageHint = 35;

      worker.onmessage = (event) => {
        const msg = event.data;
        if (!msg || msg.jobId !== jobId) return;

        if (msg.type === 'log') {
          options.onLog?.(msg.stream, msg.message);
          if (/^Page\s+\d+/i.test(msg.message)) {
            pageHint = Math.min(92, pageHint + 4);
            options.onProgress?.(pageHint, msg.message);
          }
          return;
        }

        if (msg.type === 'done') {
          if (settled) return;
          settled = true;
          cleanup();
          options.onProgress?.(100, 'Done');
          resolve({
            exitCode: msg.exitCode,
            stdout: msg.stdout,
            stderr: msg.stderr,
            files: msg.files.map((f: { name: string; data: ArrayBuffer }) => ({
              name: f.name,
              data: new Uint8Array(f.data),
            })),
          });
          return;
        }

        if (msg.type === 'error') {
          if (settled) return;
          settled = true;
          cleanup();
          const err = new Error(msg.message || `${engine} failed.`);
          if (msg.isOom) err.name = 'OutOfMemoryError';
          reject(err);
        }
      };

      worker.onerror = (event) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(event.message || `${engine} Web Worker crashed.`));
      };

      worker.postMessage(
        {
          jobId,
          engine,
          factoryName: cfg.factoryName,
          coreJsUrl,
          wasmBytes: clonedWasm,
          args,
          files,
          outputs: options.outputs ?? [],
          collectDirs: options.collectDirs ?? [],
          dirs: options.dirs ?? [],
        },
        transfer
      );
    });
  })();

  const cancel = () => {
    if (settled) return;
    settled = true;
    cleanup();
    const err = new Error('Cancelled by user.');
    err.name = 'AbortError';
    rejectFn?.(err);
  };

  return { jobId, promise, cancel };
}
