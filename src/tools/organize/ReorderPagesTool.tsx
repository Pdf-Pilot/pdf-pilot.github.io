import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToDataUrl,
} from '../../utils/pdfjs';
import { runPdfLibJob } from '../../workers/workerClient';

interface ReorderResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function ReorderPagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('reorder-pages');
  const runner = useWorkerRunner<ReorderResult>();

  const [order, setOrder] = useState<number[]>([]); // 1-based page numbers
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!loaded) {
      setOrder([]);
      setThumbs({});
      return;
    }
    setOrder(Array.from({ length: loaded.pageCount }, (_, i) => i + 1));

    let active = true;
    loadPdfJsDocument(loaded.bytes)
      .then(async (doc) => {
        try {
          const limit = Math.min(loaded.pageCount, 120);
          for (let p = 1; p <= limit; p++) {
            if (!active) break;
            const res = await renderPageToDataUrl(doc, p, {
              scale: 0.3,
              quality: 0.7,
            });
            if (active) {
              setThumbs((prev) => ({ ...prev, [p]: res.dataUrl }));
            }
          }
        } finally {
          await destroyPdfJsDocument(doc);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [loaded]);

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= order.length || from === to) return;
    setOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    runner.clearOutput();
  };

  const handleApply = async () => {
    if (!loaded) return;
    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<ReorderResult>(
        'extract-or-reorder',
        { bytes: bytesCopy, pageIndices: order.map((p) => p - 1) },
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-sm">
              <span className="font-semibold">{loaded.file.name}</span> · Drag
              cards or use arrow buttons to reorder {loaded.pageCount} pages.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrder(
                    Array.from({ length: loaded.pageCount }, (_, i) => i + 1)
                  );
                  runner.clearOutput();
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Order
              </button>
              <button
                type="button"
                disabled={runner.progress !== null}
                onClick={handleApply}
                className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Save New Order
              </button>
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
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {order.map((pageNum, idx) => (
              <div
                key={`${pageNum}-${idx}`}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) moveItem(dragIndex, idx);
                  setDragIndex(null);
                }}
                className={`flex cursor-grab flex-col items-center rounded-xl border bg-white p-2 shadow-2xs transition active:cursor-grabbing dark:bg-slate-900 ${
                  dragIndex === idx
                    ? 'border-blue-500 opacity-50'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  {thumbs[pageNum] ? (
                    <img
                      src={thumbs[pageNum]}
                      alt={`Original page ${pageNum}`}
                      className="max-h-full max-w-full object-contain pointer-events-none"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">
                      Page {pageNum}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex w-full items-center justify-between gap-1 text-xs">
                  <button
                    type="button"
                    disabled={idx === 0}
                    aria-label={`Move page ${pageNum} earlier`}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    #{idx + 1} (p.{pageNum})
                  </span>
                  <button
                    type="button"
                    disabled={idx === order.length - 1}
                    aria-label={`Move page ${pageNum} later`}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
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
          loaded ? `${stripPdfExt(loaded.file.name)}-reordered.pdf` : 'reordered.pdf'
        }
        resultTitle={
          runner.result
            ? `Reordered PDF ready (${runner.result.pageCount} pages)`
            : undefined
        }
      />
    </div>
  );
}
