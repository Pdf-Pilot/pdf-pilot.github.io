import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { PageSelector } from '../../components/PageSelector';
import { ThumbnailGrid } from '../../components/ThumbnailGrid';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { formatPageRanges } from '../../utils/pageRange';
import { runPdfLibJob } from '../../workers/workerClient';

interface DupResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function DuplicatePagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('duplicate-pages');
  const runner = useWorkerRunner<DupResult>();

  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');
  const [copies, setCopies] = useState(2);
  const [placement, setPlacement] = useState<'adjacent' | 'end'>('adjacent');

  useEffect(() => {
    if (loaded) {
      setSelected([1]);
      setRangeText('1');
    }
  }, [loaded]);

  const handleRun = async () => {
    if (!loaded || selected.length === 0) return;
    const selectedSet = new Set(selected);
    const indices: number[] = [];

    if (placement === 'adjacent') {
      for (let p = 1; p <= loaded.pageCount; p++) {
        indices.push(p - 1);
        if (selectedSet.has(p)) {
          for (let c = 1; c < copies; c++) indices.push(p - 1);
        }
      }
    } else {
      for (let p = 1; p <= loaded.pageCount; p++) indices.push(p - 1);
      for (let c = 1; c < copies; c++) {
        for (const p of selected) indices.push(p - 1);
      }
    }

    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<DupResult>(
        'extract-or-reorder',
        { bytes: bytesCopy, pageIndices: indices },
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
        <div className="space-y-4">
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

          <PageSelector
            totalPages={loaded.pageCount}
            selectedPages={selected}
            onChange={setSelected}
            rangeInput={rangeText}
            onRangeInputChange={setRangeText}
          />

          <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Total copies of selected pages</span>
              <input
                type="number"
                min={2}
                max={20}
                value={copies}
                onChange={(e) => setCopies(Math.max(2, Number(e.target.value) || 2))}
                className="block w-36 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium">Placement</span>
              <select
                value={placement}
                onChange={(e) =>
                  setPlacement(e.target.value as 'adjacent' | 'end')
                }
                className="block rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="adjacent">Right next to each page</option>
                <option value="end">Append duplicates at end</option>
              </select>
            </label>
            <button
              type="button"
              disabled={selected.length === 0 || runner.progress !== null}
              onClick={handleRun}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Duplicate Selected Pages
            </button>
          </div>

          <ThumbnailGrid
            fileBytes={loaded.bytes}
            selectedPages={selected}
            onTogglePage={(p) => {
              setSelected((prev) => {
                const next = prev.includes(p)
                  ? prev.filter((x) => x !== p)
                  : [...prev, p].sort((a, b) => a - b);
                setRangeText(formatPageRanges(next));
                return next;
              });
            }}
          />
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
          loaded
            ? `${stripPdfExt(loaded.file.name)}-duplicated.pdf`
            : 'duplicated.pdf'
        }
        resultTitle={
          runner.result
            ? `Duplicated PDF ready (${runner.result.pageCount} pages)`
            : undefined
        }
      />
    </div>
  );
}
