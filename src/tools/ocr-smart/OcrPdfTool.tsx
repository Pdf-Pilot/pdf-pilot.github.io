import { useRef, useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import type { Worker as TesseractWorker } from 'tesseract.js';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { OCR_LANGUAGES, createLocalTesseractWorker } from '../../utils/ocrHelper';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';

export default function OcrPdfTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('ocr-pdf');
  const runner = useWorkerRunner<Uint8Array>();

  const [lang, setLang] = useState('eng');
  const [dpi, setDpi] = useState(180);
  const workerRef = useRef<TesseractWorker | null>(null);
  const cancelRef = useRef(false);

  const handleRun = async () => {
    if (!loaded) return;
    cancelRef.current = false;

    await runner.runAsync(async (onProgress) => {
      onProgress(5, `Initializing Tesseract OCR (${lang})...`);
      const ocrWorker = await createLocalTesseractWorker(lang, (status, p) => {
        if (status.includes('loading language')) {
          onProgress(Math.round(5 + p * 15), `Loading ${lang} language data...`);
        }
      });
      workerRef.current = ocrWorker;

      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const mergedDoc = await PDFDocument.create();
      const canvas = document.createElement('canvas');

      try {
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          if (cancelRef.current) {
            const err = new Error('Cancelled by user.');
            err.name = 'AbortError';
            throw err;
          }
          onProgress(
            20 + Math.round(((p - 1) / pdfjsDoc.numPages) * 75),
            `Running OCR on page ${p} of ${pdfjsDoc.numPages}...`
          );
          await renderPageToCanvas(pdfjsDoc, p, canvas, dpi / 72);
          const pngBlob = await new Promise<Blob>((res, rej) =>
            canvas.toBlob(
              (b) => (b ? res(b) : rej(new Error('Canvas encode failed'))),
              'image/png'
            )
          );
          const result = await ocrWorker.recognize(
            pngBlob,
            { pdfTitle: stripPdfExt(loaded.file.name) },
            { pdf: true, text: true }
          );

          const pagePdfBytes = result.data.pdf
            ? new Uint8Array(result.data.pdf)
            : null;
          if (!pagePdfBytes || pagePdfBytes.byteLength === 0) {
            throw new Error('Tesseract did not emit a searchable PDF page.');
          }
          const singleDoc = await PDFDocument.load(pagePdfBytes);
          const [copied] = await mergedDoc.copyPages(singleDoc, [0]);
          mergedDoc.addPage(copied);
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(pdfjsDoc);
        await ocrWorker.terminate();
        workerRef.current = null;
      }

      onProgress(97, 'Saving searchable PDF...');
      return mergedDoc.save({ useObjectStreams: true });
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
              <span className="font-medium">OCR Language (cached after 1st load)</span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                {OCR_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Render DPI</span>
              <select
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={150}>150 DPI (Faster)</option>
                <option value={180}>180 DPI (Balanced)</option>
                <option value={250}>250 DPI (High Accuracy)</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Run OCR &amp; Create Searchable PDF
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
          void workerRef.current?.terminate();
          runner.cancel();
        }}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-ocr.pdf` : 'ocr-searchable.pdf'
        }
      />
    </div>
  );
}
