import { useRef, useState } from 'react';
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

interface OcrTextResult {
  text: string;
  bytes: Uint8Array;
}

export default function OcrTextTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('ocr-text');
  const runner = useWorkerRunner<OcrTextResult>();

  const [lang, setLang] = useState('eng');
  const workerRef = useRef<TesseractWorker | null>(null);
  const cancelRef = useRef(false);

  const handleRun = async () => {
    if (!loaded) return;
    cancelRef.current = false;

    await runner.runAsync(async (onProgress) => {
      onProgress(5, `Loading Tesseract OCR (${lang})...`);
      const ocrWorker = await createLocalTesseractWorker(lang);
      workerRef.current = ocrWorker;
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const canvas = document.createElement('canvas');
      const chunks: string[] = [];

      try {
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          if (cancelRef.current) {
            const err = new Error('Cancelled by user.');
            err.name = 'AbortError';
            throw err;
          }
          onProgress(
            15 + Math.round(((p - 1) / pdfjsDoc.numPages) * 80),
            `Recognizing text on page ${p}/${pdfjsDoc.numPages}...`
          );
          await renderPageToCanvas(pdfjsDoc, p, canvas, 180 / 72);
          const blob = await new Promise<Blob>((res, rej) =>
            canvas.toBlob(
              (b) => (b ? res(b) : rej(new Error('Canvas encode failed'))),
              'image/png'
            )
          );
          const res = await ocrWorker.recognize(blob);
          chunks.push(`--- Page ${p} ---\n${res.data.text.trim()}`);
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(pdfjsDoc);
        await ocrWorker.terminate();
        workerRef.current = null;
      }

      const text = chunks.join('\n\n');
      return { text, bytes: new TextEncoder().encode(text) };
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

          <div className="flex flex-wrap items-end gap-4">
            <label className="space-y-1 text-sm">
              <span className="font-medium">OCR Language</span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="block rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                {OCR_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleRun}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Extract Text via OCR
            </button>
          </div>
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
        resultBytes={runner.result?.bytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-ocr.txt` : 'ocr.txt'
        }
        resultMimeType="text/plain;charset=utf-8"
      />

      {runner.result && (
        <pre className="max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900">
          {runner.result.text}
        </pre>
      )}
    </div>
  );
}
