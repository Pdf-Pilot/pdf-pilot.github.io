import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface NupResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

const GRID_OPTIONS: Record<string, { cols: number; rows: number; landscape: boolean }> = {
  '2': { cols: 2, rows: 1, landscape: true },
  '4': { cols: 2, rows: 2, landscape: false },
  '6': { cols: 3, rows: 2, landscape: true },
  '9': { cols: 3, rows: 3, landscape: false },
  '16': { cols: 4, rows: 4, landscape: false },
};

export default function NupLayoutTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('nup-layout');
  const runner = useWorkerRunner<NupResult>();

  const [perSheet, setPerSheet] = useState<'2' | '4' | '6' | '9' | '16'>('4');
  const [margin, setMargin] = useState(18);
  const [orientation, setOrientation] = useState<'auto' | 'portrait' | 'landscape'>('auto');

  const handleRun = async () => {
    if (!loaded) return;
    const cfg = GRID_OPTIONS[perSheet];
    const isLandscape =
      orientation === 'auto' ? cfg.landscape : orientation === 'landscape';
    const sheetWidth = isLandscape ? 841.89 : 595.28;
    const sheetHeight = isLandscape ? 595.28 : 841.89;

    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<NupResult>(
        'nup',
        {
          bytes: bytesCopy,
          cols: cfg.cols,
          rows: cfg.rows,
          sheetWidth,
          sheetHeight,
          margin,
        },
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
              <span className="font-medium">Pages per Sheet</span>
              <select
                value={perSheet}
                onChange={(e) =>
                  setPerSheet(e.target.value as '2' | '4' | '6' | '9' | '16')
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="2">2-up (2 × 1)</option>
                <option value="4">4-up (2 × 2)</option>
                <option value="6">6-up (3 × 2)</option>
                <option value="9">9-up (3 × 3)</option>
                <option value="16">16-up (4 × 4)</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium">Sheet Orientation (A4)</span>
              <select
                value={orientation}
                onChange={(e) =>
                  setOrientation(
                    e.target.value as 'auto' | 'portrait' | 'landscape'
                  )
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="auto">Auto</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium">Margin (pt)</span>
              <input
                type="number"
                min={0}
                max={72}
                value={margin}
                onChange={(e) => setMargin(Math.max(0, Number(e.target.value) || 0))}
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
            Create {perSheet}-Up PDF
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
          loaded ? `${stripPdfExt(loaded.file.name)}-${perSheet}up.pdf` : 'nup.pdf'
        }
        resultTitle={
          runner.result
            ? `Created ${runner.result.pageCount} sheet(s)`
            : undefined
        }
      />
    </div>
  );
}
