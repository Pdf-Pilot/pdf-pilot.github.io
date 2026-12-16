import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import {
  formatBytes,
  formatPercentDelta,
  stripPdfExt,
} from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

type Preset = 'screen' | 'ebook' | 'printer' | 'custom' | 'target';

export interface CompressPdfToolProps {
  defaultPreset?: Preset;
  defaultTargetKb?: number;
}

export default function CompressPdfTool({
  defaultPreset = 'ebook',
  defaultTargetKb = 100,
}: CompressPdfToolProps = {}) {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<Preset>(defaultPreset);
  const [customDpi, setCustomDpi] = useState(120);
  const [targetKb, setTargetKb] = useState(defaultTargetKb);
  const [note, setNote] = useState<string | null>(null);

  const runGhostscriptPass = async (
    inputBytes: Uint8Array,
    dpi: number | null,
    pdfSetting: string | null,
    grayscale = false
  ): Promise<Uint8Array> => {
    const args = [
      '-sDEVICE=pdfwrite',
      '-dCompatibilityLevel=1.4',
      '-dNOPAUSE',
      '-dQUIET',
      '-dBATCH',
      '-dDetectDuplicateImages=true',
      '-dCompressFonts=true',
      '-dSubsetFonts=true',
    ];

    if (grayscale) {
      args.push(
        '-sColorConversionStrategy=Gray',
        '-dProcessColorModel=/DeviceGray'
      );
    }

    if (dpi !== null) {
      args.push(
        '-dDownsampleColorImages=true',
        '-dColorImageDownsampleType=/Bicubic',
        `-dColorImageResolution=${dpi}`,
        '-dDownsampleGrayImages=true',
        `-dGrayImageResolution=${dpi}`,
        '-dDownsampleMonoImages=true',
        `-dMonoImageResolution=${Math.max(100, dpi * 2)}`
      );
    } else if (pdfSetting) {
      args.push(`-dPDFSETTINGS=/${pdfSetting}`);
    }

    args.push('-sOutputFile=/output.pdf', '/input.pdf');

    const res = await runWasmCliJob('ghostscript', args, {
      files: [{ name: '/input.pdf', data: inputBytes }],
      outputs: ['/output.pdf'],
    }).promise;

    const out = res.files.find((f) => f.name === '/output.pdf');
    if (!out) throw new Error('Ghostscript did not produce output.');
    return out.data;
  };

  const handleCompress = async () => {
    if (!file) return;
    setNote(null);
    const inputBytes = new Uint8Array(await file.arrayBuffer());

    if (preset === 'target') {
      const targetBytes = Math.max(20, targetKb) * 1024;
      await runner.runAsync(async (onProgress) => {
        const attempts: Array<{ dpi: number; gray: boolean; label: string }> = [
          { dpi: 140, gray: false, label: '140 DPI color' },
          { dpi: 100, gray: false, label: '100 DPI color' },
          { dpi: 72, gray: false, label: '72 DPI screen' },
          { dpi: 55, gray: true, label: '55 DPI grayscale' },
        ];
        let best: Uint8Array = inputBytes;
        for (let i = 0; i < attempts.length; i++) {
          const step = attempts[i];
          onProgress(
            15 + Math.round((i / attempts.length) * 75),
            `Optimizing for ≤ ${targetKb} KB (${step.label})...`
          );
          const candidate = await runGhostscriptPass(
            inputBytes,
            step.dpi,
            null,
            step.gray
          );
          if (candidate.byteLength < best.byteLength) {
            best = candidate;
          }
          if (best.byteLength <= targetBytes) {
            setNote(`Reached target under ${targetKb} KB using ${step.label}.`);
            return new Uint8Array(best);
          }
        }
        setNote(
          best.byteLength <= targetBytes
            ? `Reached target under ${targetKb} KB.`
            : `Achieved smallest size (${formatBytes(best.byteLength)}). For even smaller files, split pages first.`
        );
        return new Uint8Array(best);
      });
      return;
    }

    const dpiArg = preset === 'custom' ? customDpi : null;
    const settingArg = preset === 'custom' ? null : preset;

    await runner.run((onProgress) => {
      const args = [
        '-sDEVICE=pdfwrite',
        '-dCompatibilityLevel=1.4',
        '-dNOPAUSE',
        '-dQUIET',
        '-dBATCH',
        '-dDetectDuplicateImages=true',
        '-dCompressFonts=true',
        '-dSubsetFonts=true',
        ...(dpiArg !== null
          ? [
              '-dDownsampleColorImages=true',
              '-dColorImageDownsampleType=/Bicubic',
              `-dColorImageResolution=${dpiArg}`,
              '-dDownsampleGrayImages=true',
              `-dGrayImageResolution=${dpiArg}`,
              '-dDownsampleMonoImages=true',
              `-dMonoImageResolution=${Math.max(150, dpiArg * 2)}`,
            ]
          : [`-dPDFSETTINGS=/${settingArg}`]),
        '-sOutputFile=/output.pdf',
        '/input.pdf',
      ];
      const handle = runWasmCliJob('ghostscript', args, {
        files: [{ name: '/input.pdf', data: inputBytes }],
        outputs: ['/output.pdf'],
        onProgress,
      });
      return {
        jobId: handle.jobId,
        cancel: handle.cancel,
        promise: handle.promise.then((res) => {
          const out = res.files.find((f) => f.name === '/output.pdf');
          if (!out) throw new Error('Ghostscript did not produce output.');
          return out.data;
        }),
      };
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={file ? [file] : []}
        onFiles={(files) => {
          setFile(files[0]);
          setNote(null);
          recordRecentFile(files[0].name, files[0].size, 'compress-pdf');
          runner.clearOutput();
        }}
        disabled={runner.progress !== null}
      />

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {file.name} (Original: {formatBytes(file.size)})
            </span>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setNote(null);
                runner.clearOutput();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {(
              [
                ['screen', 'Screen (72 DPI)', 'Smallest'],
                ['ebook', 'eBook (150 DPI)', 'Balanced'],
                ['printer', 'Printer (300 DPI)', 'High quality'],
                ['custom', 'Custom DPI', 'Pick DPI'],
                ['target', 'Target Size (KB)', 'For portals'],
              ] as const
            ).map(([id, title, sub]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPreset(id)}
                className={`rounded-xl border p-3 text-left transition ${
                  preset === id
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <div className="text-xs font-semibold">{title}</div>
                <div className="text-[11px] opacity-75">{sub}</div>
              </button>
            ))}
          </div>

          {preset === 'custom' && (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">
                Target Image Resolution: {customDpi} DPI
              </span>
              <input
                type="range"
                min={50}
                max={300}
                step={10}
                value={customDpi}
                onChange={(e) => setCustomDpi(Number(e.target.value))}
                className="w-full max-w-md"
              />
            </label>
          )}

          {preset === 'target' && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium">Target max size:</span>
              {[50, 100, 200, 500, 1024].map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => setTargetKb(kb)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    targetKb === kb
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {kb === 1024 ? '1 MB' : `${kb} KB`}
                </button>
              ))}
              <input
                type="number"
                min={20}
                max={10240}
                value={targetKb}
                onChange={(e) => setTargetKb(Math.max(20, Number(e.target.value) || 100))}
                className="w-24 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <span className="text-xs text-slate-500">KB</span>
            </div>
          )}

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleCompress}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Compress PDF
          </button>
        </div>
      )}

      {note && (
        <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
          {note}
        </p>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={
          file ? `${stripPdfExt(file.name)}-compressed.pdf` : 'compressed.pdf'
        }
        resultTitle={
          file && runner.result
            ? `Compressed: ${formatBytes(file.size)} → ${formatBytes(
                runner.result.byteLength
              )} (${formatPercentDelta(file.size, runner.result.byteLength)})`
            : undefined
        }
      />
    </div>
  );
}
