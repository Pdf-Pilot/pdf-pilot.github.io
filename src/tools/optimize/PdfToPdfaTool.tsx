import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

export default function PdfToPdfaTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [file, setFile] = useState<File | null>(null);
  const [standard, setStandard] = useState<'pdfa-1' | 'pdfa-2' | 'pdfx'>('pdfa-2');

  const handleConvert = async () => {
    if (!file) return;
    const args = [
      '-sDEVICE=pdfwrite',
      '-dNOPAUSE',
      '-dQUIET',
      '-dBATCH',
      '-dNOOUTERSAVE',
    ];

    if (standard === 'pdfa-1') {
      args.push(
        '-dPDFA=1',
        '-dPDFACompatibilityPolicy=1',
        '-sColorConversionStrategy=RGB',
        '-sProcessColorModel=/DeviceRGB'
      );
    } else if (standard === 'pdfa-2') {
      args.push(
        '-dPDFA=2',
        '-dPDFACompatibilityPolicy=1',
        '-sColorConversionStrategy=RGB',
        '-sProcessColorModel=/DeviceRGB'
      );
    } else {
      args.push(
        '-dPDFX',
        '-sColorConversionStrategy=CMYK',
        '-sProcessColorModel=/DeviceCMYK'
      );
    }

    args.push('-sOutputFile=/output.pdf', '/input.pdf');

    const inputBytes = new Uint8Array(await file.arrayBuffer());
    await runner.run((onProgress) => {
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
          if (!out) throw new Error('Ghostscript PDF/A conversion failed.');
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
          recordRecentFile(files[0].name, files[0].size, 'pdf-to-pdfa');
          runner.clearOutput();
        }}
        disabled={runner.progress !== null}
      />

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">{file.name}</span>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                runner.clearOutput();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {(
              [
                ['pdfa-2', 'PDF/A-2b (Recommended Archival)'],
                ['pdfa-1', 'PDF/A-1b (Strict Flattened Transparency)'],
                ['pdfx', 'PDF/X-3 (CMYK Print Production)'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStandard(id)}
                className={`rounded-xl border px-3 py-2 font-semibold ${
                  standard === id
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleConvert}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Convert to {standard.toUpperCase()}
          </button>
        </div>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={
          file
            ? `${stripPdfExt(file.name)}-${standard}.pdf`
            : `${standard}.pdf`
        }
      />
    </div>
  );
}
