import{S as e}from"./index-Thf9McKT.js";import{t}from"./workerClient-DLTga3H7.js";var n={qpdf:{dir:`engines/qpdf`,coreJs:`qpdf-core.js`,wasm:`qpdf-core.wasm`,factoryName:`createQpdfCore`},ghostscript:{dir:`engines/ghostscript`,coreJs:`gs-core.js`,wasm:`gs-core.wasm`,factoryName:`createGhostscriptCore`}},r={};async function i(t){let i=r[t];if(i)return i;let a=n[t],o=e(a.dir),s=new URL(a.wasm,o).href,c=await fetch(s);if(!c.ok)throw Error(`Failed to load ${t} WebAssembly (${c.status} ${c.statusText}).`);let l=await c.arrayBuffer();return r[t]=l,l}var a=String.raw`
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
`;function o(r,o,s={}){let c=t(r),l=null,u=!1,d=null,f=()=>{l&&=(l.terminate(),null)};return{jobId:c,promise:(async()=>{s.onProgress?.(10,`Loading ${r.toUpperCase()} WebAssembly...`);let t=await i(r);if(u){let e=Error(`Cancelled by user.`);throw e.name=`AbortError`,e}s.onProgress?.(35,`Running ${r.toUpperCase()}...`);let p=n[r],m=e(p.dir),h=new URL(p.coreJs,m).href,g=[],_=t.slice(0);g.push(_);let v=(s.files??[]).map(e=>{let t=e.data instanceof Uint8Array?e.data.buffer.slice(e.data.byteOffset,e.data.byteOffset+e.data.byteLength):e.data.slice(0);return g.push(t),{name:e.name,data:t}});return await new Promise((e,t)=>{d=t;let n=URL.createObjectURL(new Blob([a],{type:`text/javascript`}));l=new Worker(n),URL.revokeObjectURL(n);let i=35;l.onmessage=n=>{let a=n.data;if(a&&a.jobId===c){if(a.type===`log`)s.onLog?.(a.stream,a.message),/^Page\s+\d+/i.test(a.message)&&(i=Math.min(92,i+4),s.onProgress?.(i,a.message));else if(a.type===`done`){if(u)return;u=!0,f(),s.onProgress?.(100,`Done`),e({exitCode:a.exitCode,stdout:a.stdout,stderr:a.stderr,files:a.files.map(e=>({name:e.name,data:new Uint8Array(e.data)}))})}else if(a.type===`error`){if(u)return;u=!0,f();let e=Error(a.message||`${r} failed.`);a.isOom&&(e.name=`OutOfMemoryError`),t(e)}}},l.onerror=e=>{u||(u=!0,f(),t(Error(e.message||`${r} Web Worker crashed.`)))},l.postMessage({jobId:c,engine:r,factoryName:p.factoryName,coreJsUrl:h,wasmBytes:_,args:o,files:v,outputs:s.outputs??[],collectDirs:s.collectDirs??[],dirs:s.dirs??[]},g)})})(),cancel:()=>{if(u)return;u=!0,f();let e=Error(`Cancelled by user.`);e.name=`AbortError`,d?.(e)}}}export{o as t};