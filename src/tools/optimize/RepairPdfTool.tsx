import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

interface RepairResult {
  bytes: Uint8Array;
  log: string;
}

export default function RepairPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<RepairResult>();
  const [file, setFile] = useState<File | null>(null);

  const handleRepair = async () => {
    if (!file) return;
    const inputBytes = new Uint8Array(await file.arrayBuffer());
    await runner.run((onProgress) => {
      const handle = runWasmCliJob('qpdf', ['/input.pdf', '/output.pdf'], {
        files: [{ name: '/input.pdf', data: inputBytes }],
        outputs: ['/output.pdf'],
        onProgress,
      });
      return {
        jobId: handle.jobId,
        cancel: handle.cancel,
        promise: handle.promise.then((res) => {
          const out = res.files.find((f) => f.name === '/output.pdf');
          if (!out) throw new Error('Unable to recover a valid PDF structure.');
          return {
            bytes: out.data,
            log: [res.stdout, res.stderr].filter(Boolean).join('\n'),
          };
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
          recordRecentFile(files[0].name, files[0].size, 'repair-pdf');
          runner.clearOutput();
        }}
        disabled={runner.progress !== null}
      />

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-sm font-semibold">{file.name}</span>
          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRepair}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Repair PDF Structure
          </button>
        </div>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename={
          file ? `${stripPdfExt(file.name)}-repaired.pdf` : 'repaired.pdf'
        }
        resultTitle="PDF structure rebuilt"
      />

      {runner.result?.log && (
        <pre className="max-h-48 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
          {runner.result.log}
        </pre>
      )}
    </div>
  );
}
