import { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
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

export default function CropScanBordersTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('crop-scan-borders');
  const runner = useWorkerRunner<Uint8Array>();
  const [paddingPt, setPaddingPt] = useState(14);

  const handleRun = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const doc = await PDFDocument.load(loaded.bytes);
      const canvas = document.createElement('canvas');

      try {
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / pdfjsDoc.numPages) * 90),
            `Detecting content bounds on page ${p}/${pdfjsDoc.numPages}...`
          );
          await renderPageToCanvas(pdfjsDoc, p, canvas, 0.5);
          const ctx = canvas.getContext('2d')!;
          const w = canvas.width;
          const h = canvas.height;
          const data = ctx.getImageData(0, 0, w, h).data;

          // Ignore outer 4% edge if solid black scanner frame, detect content bounding box
          const edgeMarginX = Math.floor(w * 0.03);
          const edgeMarginY = Math.floor(h * 0.03);
          let minX = w;
          let maxX = 0;
          let minY = h;
          let maxY = 0;

          for (let y = edgeMarginY; y < h - edgeMarginY; y++) {
            for (let x = edgeMarginX; x < w - edgeMarginX; x++) {
              const idx = (y * w + x) * 4;
              const lum =
                0.299 * data[idx] +
                0.587 * data[idx + 1] +
                0.114 * data[idx + 2];
              if (lum < 238) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          if (maxX > minX + 10 && maxY > minY + 10) {
            const pdfPage = doc.getPage(p - 1);
            const box = pdfPage.getCropBox();
            const scaleX = box.width / w;
            const scaleY = box.height / h;

            const cropX = Math.max(box.x, box.x + minX * scaleX - paddingPt);
            const cropTop = Math.max(0, minY * scaleY - paddingPt);
            const cropRight = Math.min(box.width, maxX * scaleX + paddingPt);
            const cropBottom = Math.min(box.height, maxY * scaleY + paddingPt);

            const newW = Math.max(40, cropRight - (cropX - box.x));
            const newH = Math.max(40, cropBottom - cropTop);
            const newY = box.y + (box.height - cropBottom);

            pdfPage.setCropBox(cropX, newY, newW, newH);
            pdfPage.setMediaBox(cropX, newY, newW, newH);
          }
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(pdfjsDoc);
      }
      return doc.save({ useObjectStreams: true });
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex items-center gap-2 text-sm">
            <span className="font-medium">Safety padding (pt):</span>
            <input
              type="number"
              min={0}
              max={60}
              value={paddingPt}
              onChange={(e) => setPaddingPt(Number(e.target.value) || 0)}
              className="w-20 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <div className="flex items-center gap-3">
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
              Auto-Crop Borders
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
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-scan-cropped.pdf` : 'cropped.pdf'
        }
      />
    </div>
  );
}
