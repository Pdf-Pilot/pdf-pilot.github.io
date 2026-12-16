import { useEffect, useState } from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { PageSelector } from '../../components/PageSelector';
import { ThumbnailGrid } from '../../components/ThumbnailGrid';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { formatPageRanges } from '../../utils/pageRange';
import { runPdfLibJob } from '../../workers/workerClient';

interface RotateResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function RotatePagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('rotate-pages');
  const runner = useWorkerRunner<RotateResult>();

  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');
  const [rotations, setRotations] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!loaded) {
      setSelected([]);
      setRangeText('');
      setRotations({});
    } else {
      const all = Array.from({ length: loaded.pageCount }, (_, i) => i + 1);
      setSelected(all);
      setRangeText(formatPageRanges(all));
      setRotations({});
    }
  }, [loaded]);

  const applyDelta = (delta: number) => {
    if (!loaded) return;
    const targets =
      selected.length > 0
        ? selected
        : Array.from({ length: loaded.pageCount }, (_, i) => i + 1);
    setRotations((prev) => {
      const next = { ...prev };
      for (const p of targets) {
        next[p] = (((next[p] ?? 0) + delta) % 360 + 360) % 360;
      }
      return next;
    });
    runner.clearOutput();
  };

  const handleSave = async () => {
    if (!loaded) return;
    const zeroBased: Record<number, number> = {};
    for (const [pStr, deg] of Object.entries(rotations)) {
      if (deg) zeroBased[Number(pStr) - 1] = deg;
    }
    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<RotateResult>(
        'rotate',
        { bytes: bytesCopy, rotations: zeroBased },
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium">
              {loaded.file.name} ({loaded.pageCount} pages)
            </span>
            <button
              type="button"
              onClick={() => {
                reset();
                runner.clearOutput();
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600"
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyDelta(-90)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Rotate Left 90°
            </button>
            <button
              type="button"
              onClick={() => applyDelta(90)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              <RotateCw className="h-4 w-4" />
              Rotate Right 90°
            </button>
            <button
              type="button"
              onClick={() => applyDelta(180)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              180°
            </button>
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleSave}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Apply Rotation
            </button>
          </div>

          <ThumbnailGrid
            fileBytes={loaded.bytes}
            selectedPages={selected}
            pageRotations={rotations}
            onTogglePage={(p) => {
              setSelected((prev) => {
                const next = prev.includes(p)
                  ? prev.filter((x) => x !== p)
                  : [...prev, p].sort((a, b) => a - b);
                setRangeText(formatPageRanges(next));
                return next;
              });
            }}
            renderBadge={(p) =>
              rotations[p] ? (
                <span className="rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  +{rotations[p]}°
                </span>
              ) : null
            }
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
          loaded ? `${stripPdfExt(loaded.file.name)}-rotated.pdf` : 'rotated.pdf'
        }
      />
    </div>
  );
}
