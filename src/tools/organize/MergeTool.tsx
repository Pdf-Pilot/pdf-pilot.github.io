import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, FileText, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ProgressBar } from '../../components/ProgressBar';
import { DownloadButton } from '../../components/DownloadButton';
import { useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../i18n';
import { formatBytes } from '../../utils/format';
import { formatFriendlyError } from '../../utils/fileMemory';
import { runPdfLibJob } from '../../workers/workerClient';
import type { JobHandle } from '../../workers/types';

interface MergeResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function MergeTool() {
  const { t } = useI18n();
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);

  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MergeResult | null>(null);
  const jobRef = useRef<JobHandle<MergeResult> | null>(null);

  const handleAddFiles = (incoming: File[]) => {
    setError(null);
    setResult(null);
    setFiles((prev) => [...prev, ...incoming]);
    for (const f of incoming) {
      recordRecentFile(f.name, f.size, 'merge');
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
    setResult(null);
  };

  const removeAt = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setResult(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('Please select at least 2 PDF files to merge.');
      return;
    }
    setError(null);
    setResult(null);
    setProgress(5);
    setStatusMsg('Reading selected PDFs...');

    try {
      const buffers = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          bytes: await f.arrayBuffer(),
        }))
      );
      const transfer = buffers.map((b) => b.bytes);

      const handle = runPdfLibJob<MergeResult>(
        'merge',
        { files: buffers },
        {
          transfer,
          onProgress: (p, msg) => {
            setProgress(p);
            if (msg) setStatusMsg(msg);
          },
        }
      );
      jobRef.current = handle;
      const merged = await handle.promise;
      setResult(merged);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        setError(t.cancelled);
      } else {
        setError(formatFriendlyError(err, t.oomError));
      }
    } finally {
      jobRef.current = null;
      setProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        selectedFiles={files}
        onFiles={handleAddFiles}
        disabled={progress !== null}
      />

      {files.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Files to merge ({files.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setResult(null);
                setError(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400"
            >
              {t.reset}
            </button>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${file.size}-${idx}`}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                    {file.name}
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">
                    ({formatBytes(file.size)})
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Move ${file.name} up`}
                    disabled={idx === 0 || progress !== null}
                    onClick={() => move(idx, -1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${file.name} down`}
                    disabled={idx === files.length - 1 || progress !== null}
                    onClick={() => move(idx, 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    disabled={progress !== null}
                    onClick={() => removeAt(idx)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 disabled:opacity-30 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <button
              type="button"
              disabled={files.length < 2 || progress !== null}
              onClick={handleMerge}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Merge {files.length} PDFs
            </button>
          </div>
        </div>
      )}

      {progress !== null && (
        <ProgressBar
          progress={progress}
          message={statusMsg}
          onCancel={() => jobRef.current?.cancel()}
        />
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40">
          <div>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              Merged PDF ready ({result.pageCount} {t.pages})
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Processed 100% locally in your browser.
            </p>
          </div>
          <DownloadButton bytes={result.bytes} filename="merged.pdf" />
        </div>
      )}
    </div>
  );
}
