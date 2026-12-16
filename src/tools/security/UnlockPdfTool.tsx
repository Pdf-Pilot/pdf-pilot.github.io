import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes, stripPdfExt } from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

export default function UnlockPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');

  const handleUnlock = async () => {
    if (!file) return;
    const args = [
      ...(password ? [`--password=${password}`] : []),
      '--decrypt',
      '/input.pdf',
      '/output.pdf',
    ];
    const inputBytes = new Uint8Array(await file.arrayBuffer());
    await runner.run((onProgress) => {
      const handle = runWasmCliJob('qpdf', args, {
        files: [{ name: '/input.pdf', data: inputBytes }],
        outputs: ['/output.pdf'],
        onProgress,
      });
      return {
        jobId: handle.jobId,
        cancel: handle.cancel,
        promise: handle.promise.then((res) => {
          const out = res.files.find((f) => f.name === '/output.pdf');
          if (!out) throw new Error('Could not decrypt PDF. Check the password.');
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
          recordRecentFile(files[0].name, files[0].size, 'unlock-pdf');
          runner.clearOutput();
        }}
        disabled={runner.progress !== null}
      />

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {file.name} ({formatBytes(file.size)})
            </span>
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

          <label className="block space-y-1 text-sm">
            <span className="font-medium">
              PDF Password (leave empty if only owner restrictions are set)
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full max-w-md rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleUnlock}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Unlock PDF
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
          file ? `${stripPdfExt(file.name)}-unlocked.pdf` : 'unlocked.pdf'
        }
        resultTitle="Decrypted PDF ready"
      />
    </div>
  );
}
