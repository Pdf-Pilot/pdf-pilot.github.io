import { useRef, useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';
import { runPdfLibJob } from '../../workers/workerClient';

interface CleanResult {
  bytes: ArrayBuffer;
  pageCount: number;
  removedPages: number[];
}

export default function RemoveBlankPagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('remove-blank-pages');
  const runner = useWorkerRunner<CleanResult>();
  const [thresholdPct, setThresholdPct] = useState(0.5); // % of non-white pixels below which page is blank
  const cancelRef = useRef(false);

  const handleScanAndRemove = async () => {
    if (!loaded) return;
    cancelRef.current = false;

    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      const canvas = document.createElement('canvas');
      const keepIndices: number[] = [];
      const removedPages: number[] = [];

      try {
        for (let p = 1; p <= doc.numPages; p++) {
          if (cancelRef.current) {
            const err = new Error('Cancelled by user.');
            err.name = 'AbortError';
            throw err;
          }
          onProgress(
            Math.round(((p - 1) / doc.numPages) * 75),
            `Analyzing page ${p} of ${doc.numPages}...`
          );
          await renderPageToCanvas(doc, p, canvas, 0.35);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let nonWhite = 0;
          const totalPixels = canvas.width * canvas.height;
          for (let i = 0; i < img.length; i += 4) {
            if (img[i] < 245 || img[i + 1] < 245 || img[i + 2] < 245) {
              nonWhite += 1;
            }
          }
          const coveragePct = (nonWhite / Math.max(1, totalPixels)) * 100;
          if (coveragePct < thresholdPct) {
            removedPages.push(p);
          } else {
            keepIndices.push(p - 1);
          }
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(doc);
      }

      if (keepIndices.length === 0) {
        throw new Error(
          'All pages matched the blank threshold. Lower the threshold percentage.'
        );
      }

      onProgress(82, 'Building cleaned PDF...');
      const bytesCopy = loaded.bytes.slice().buffer;
      const handle = runPdfLibJob<{ bytes: ArrayBuffer; pageCount: number }>(
        'extract-or-reorder',
        { bytes: bytesCopy, pageIndices: keepIndices },
        { transfer: [bytesCopy] }
      );
      const res = await handle.promise;
      onProgress(100, 'Complete');
      return { ...res, removedPages };
    });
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

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">
              Blank sensitivity threshold: {thresholdPct}% non-white ink
            </span>
            <input
              type="range"
              min={0.05}
              max={3}
              step={0.05}
              value={thresholdPct}
              onChange={(e) => setThresholdPct(Number(e.target.value))}
              className="w-full max-w-md"
            />
            <span className="block text-xs text-slate-500">
              Pages with less than {thresholdPct}% ink/markings are treated as blank.
            </span>
          </label>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleScanAndRemove}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Detect & Remove Blank Pages
          </button>
        </div>
      )}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={() => {
          cancelRef.current = true;
          runner.cancel();
        }}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-no-blanks.pdf` : 'cleaned.pdf'
        }
        resultTitle={
          runner.result
            ? runner.result.removedPages.length > 0
              ? `Removed ${runner.result.removedPages.length} blank page(s): ${runner.result.removedPages.join(', ')}`
              : 'No blank pages detected; kept all pages'
            : undefined
        }
      />
    </div>
  );
}
