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

export default function RasterizePdfTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('rasterize-pdf');
  const runner = useWorkerRunner<Uint8Array>();
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(0.85);

  const handleRasterize = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const outDoc = await PDFDocument.create();
      const canvas = document.createElement('canvas');
      const scale = dpi / 72;

      try {
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / pdfjsDoc.numPages) * 90),
            `Rasterizing page ${p}/${pdfjsDoc.numPages} at ${dpi} DPI...`
          );
          const page = await pdfjsDoc.getPage(p);
          const vp = page.getViewport({ scale: 1 });
          page.cleanup();
          await renderPageToCanvas(pdfjsDoc, p, canvas, scale);
          const blob = await new Promise<Blob>((res, rej) =>
            canvas.toBlob(
              (b) => (b ? res(b) : rej(new Error('JPEG encode failed'))),
              'image/jpeg',
              quality
            )
          );
          const jpgBytes = new Uint8Array(await blob.arrayBuffer());
          const emb = await outDoc.embedJpg(jpgBytes);
          const outPage = outDoc.addPage([vp.width, vp.height]);
          outPage.drawImage(emb, {
            x: 0,
            y: 0,
            width: vp.width,
            height: vp.height,
          });
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(pdfjsDoc);
      }
      return outDoc.save({ useObjectStreams: true });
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

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Resolution (DPI)</span>
              <select
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={96}>96 DPI</option>
                <option value={150}>150 DPI</option>
                <option value={200}>200 DPI</option>
                <option value={300}>300 DPI</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">
                JPEG Quality ({Math.round(quality * 100)}%)
              </span>
              <input
                type="range"
                min={0.4}
                max={0.95}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRasterize}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Rasterize PDF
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
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-rasterized.pdf` : 'rasterized.pdf'
        }
      />
    </div>
  );
}
