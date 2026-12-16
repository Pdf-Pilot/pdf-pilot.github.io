import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface BlankResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function AddBlankPagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('add-blank-pages');
  const runner = useWorkerRunner<BlankResult>();

  const [position, setPosition] = useState<'start' | 'end' | 'after'>('end');
  const [afterPage, setAfterPage] = useState(1);
  const [count, setCount] = useState(1);

  const handleRun = async () => {
    if (!loaded) return;
    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<BlankResult>(
        'add-blank-pages',
        { bytes: bytesCopy, position, afterPage, count },
        { transfer: [bytesCopy], onProgress }
      )
    );
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => {
          runner.clearOutput();
          void loadFile(files[0]);
        }}
        disabled={runner.progress !== null}
      />

      {loaded && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages)
            </span>
            <button
              type="button"
              onClick={() => {
                reset();
                runner.clearOutput();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Position</span>
              <select
                value={position}
                onChange={(e) =>
                  setPosition(e.target.value as 'start' | 'end' | 'after')
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="start">At beginning</option>
                <option value="end">At end</option>
                <option value="after">After page #</option>
              </select>
            </label>

            {position === 'after' && (
              <label className="space-y-1">
                <span className="font-medium">After Page</span>
                <input
                  type="number"
                  min={1}
                  max={loaded.pageCount}
                  value={afterPage}
                  onChange={(e) => setAfterPage(Number(e.target.value) || 1)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            )}

            <label className="space-y-1">
              <span className="font-medium">Number of blank pages</span>
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Insert {count} Blank Page(s)
          </button>
        </div>
      )}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-with-blanks.pdf` : 'output.pdf'
        }
        resultTitle={
          runner.result
            ? `Updated PDF ready (${runner.result.pageCount} pages)`
            : undefined
        }
      />
    </div>
  );
}
