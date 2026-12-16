import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes, stripPdfExt } from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

export default function ProtectPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [file, setFile] = useState<File | null>(null);
  const [userPassword, setUserPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [allowPrint, setAllowPrint] = useState<'full' | 'low' | 'none'>('full');
  const [allowCopy, setAllowCopy] = useState(true);
  const [allowModify, setAllowModify] = useState<'all' | 'annotate' | 'none'>('all');

  const handleProtect = async () => {
    if (!file) return;
    if (!userPassword && !ownerPassword) {
      runner.setError('Enter a user password and/or owner password.');
      return;
    }

    const effectiveOwner = ownerPassword || userPassword;
    const args = [
      '/input.pdf',
      '/output.pdf',
      '--encrypt',
      userPassword,
      effectiveOwner,
      '256',
      `--print=${allowPrint}`,
      `--extract=${allowCopy ? 'y' : 'n'}`,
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
          if (!out) throw new Error('QPDF did not produce an output PDF.');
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
          recordRecentFile(files[0].name, files[0].size, 'protect-pdf');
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

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Document Open Password (User)</span>
              <input
                type="password"
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                placeholder="Required to open in Adobe Reader / Chrome"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Permissions Password (Owner, optional)</span>
              <input
                type="password"
                value={ownerPassword}
                onChange={(e) => setOwnerPassword(e.target.value)}
                placeholder="Defaults to open password if empty"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Printing</span>
              <select
                value={allowPrint}
                onChange={(e) => setAllowPrint(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="full">Allow high-res printing</option>
                <option value="low">Low-resolution only</option>
                <option value="none">Disallow printing</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Modifications</span>
              <select
                value={allowModify}
                onChange={(e) => setAllowModify(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="all">Allow all changes</option>
                <option value="annotate">Annotations &amp; forms only</option>
                <option value="none">Disallow modifications</option>
              </select>
            </label>
            <label className="flex items-center gap-2 pt-6 font-medium">
              <input
                type="checkbox"
                checked={allowCopy}
                onChange={(e) => setAllowCopy(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Allow copying text &amp; images
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleProtect}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Encrypt with AES-256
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
          file ? `${stripPdfExt(file.name)}-protected.pdf` : 'protected.pdf'
        }
        resultTitle="AES-256 encrypted PDF ready"
      />
    </div>
  );
}
