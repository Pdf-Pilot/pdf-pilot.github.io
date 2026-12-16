import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

export default function PdfPermissionsTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [file, setFile] = useState<File | null>(null);
  const [ownerPassword, setOwnerPassword] = useState('');
  const [allowPrint, setAllowPrint] = useState<'full' | 'low' | 'none'>('none');
  const [allowExtract, setAllowExtract] = useState(false);
  const [allowModify, setAllowModify] = useState<'all' | 'annotate' | 'form' | 'none'>('none');

  const handleApply = async () => {
    if (!file) return;
    if (!ownerPassword.trim()) {
      runner.setError('Enter an owner permissions password.');
      return;
    }

    const args = [
      '/input.pdf',
      '/output.pdf',
      '--encrypt',
      '',
      ownerPassword,
      '256',
      `--print=${allowPrint}`,
      `--extract=${allowExtract ? 'y' : 'n'}`,
      `--modify=${allowModify}`,
      '--',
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
          if (!out) throw new Error('Failed to apply permissions.');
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
          recordRecentFile(files[0].name, files[0].size, 'pdf-permissions');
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

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Owner Permissions Password (required)</span>
            <input
              type="password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              placeholder="Document remains readable without password, but locked against restricted actions"
              className="w-full max-w-lg rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Printing</span>
              <select
                value={allowPrint}
                onChange={(e) => setAllowPrint(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="none">Disallow printing</option>
                <option value="low">Low resolution only</option>
                <option value="full">Allow full printing</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Editing</span>
              <select
                value={allowModify}
                onChange={(e) => setAllowModify(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="none">Disallow editing</option>
                <option value="form">Fill forms only</option>
                <option value="annotate">Comment &amp; fill forms</option>
                <option value="all">Allow all editing</option>
              </select>
            </label>
            <label className="flex items-center gap-2 pt-6 font-medium">
              <input
                type="checkbox"
                checked={allowExtract}
                onChange={(e) => setAllowExtract(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Allow copying text &amp; graphics
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleApply}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Apply Permissions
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
          file ? `${stripPdfExt(file.name)}-permissions.pdf` : 'permissions.pdf'
        }
      />
    </div>
  );
}
