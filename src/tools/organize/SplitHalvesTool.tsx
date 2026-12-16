import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface HalvesResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function SplitHalvesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('split-halves');
  const runner = useWorkerRunner<HalvesResult>();
  const [direction, setDirection] = useState<'vertical' | 'horizontal'>('vertical');

  const handleRun = async () => {
    if (!loaded) return;
    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<HalvesResult>(
        'split-halves',
        { bytes: bytesCopy, direction },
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages → {loaded.pageCount * 2} halves)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={direction}
              onChange={(e) =>
                setDirection(e.target.value as 'vertical' | 'horizontal')
              }
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="vertical">Vertical cut (Left | Right)</option>
              <option value="horizontal">Horizontal cut (Top / Bottom)</option>
            </select>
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
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleRun}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Split Pages in Halves
            </button>
          </div>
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
          loaded ? `${stripPdfExt(loaded.file.name)}-halves.pdf` : 'halves.pdf'
        }
        resultTitle={
          runner.result
            ? `Split into ${runner.result.pageCount} pages`
            : undefined
        }
      />
    </div>
  );
}
