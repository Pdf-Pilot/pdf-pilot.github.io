import { useRef, useState } from 'react';
import type { Worker as TesseractWorker } from 'tesseract.js';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { OCR_LANGUAGES, createLocalTesseractWorker } from '../../utils/ocrHelper';

interface ImgOcrResult {
  text: string;
  bytes: Uint8Array;
  confidence: number;
}

export default function ImageOcrTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<ImgOcrResult>();

  const [file, setFile] = useState<File | null>(null);
  const [lang, setLang] = useState('eng');
  const workerRef = useRef<TesseractWorker | null>(null);

  const handleRun = async () => {
    if (!file) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(10, `Loading Tesseract (${lang})...`);
      const ocrWorker = await createLocalTesseractWorker(lang, (status, p) => {
        onProgress(Math.round(10 + p * 85), status);
      });
      workerRef.current = ocrWorker;
      try {
        const res = await ocrWorker.recognize(file);
        const text = res.data.text.trim();
        return {
          text,
          bytes: new TextEncoder().encode(text),
          confidence: res.data.confidence,
        };
      } finally {
        await ocrWorker.terminate();
        workerRef.current = null;
      }
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/*"
        selectedFiles={file ? [file] : []}
        onFiles={(files) => {
          setFile(files[0]);
          recordRecentFile(files[0].name, files[0].size, 'image-ocr');
          runner.clearOutput();
        }}
        label="Drop an image (JPG, PNG, WebP, BMP) to extract text"
      />

      {file && (
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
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
          </div>
          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Extract Text from Image
          </button>
        </div>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={() => {
          void workerRef.current?.terminate();
          runner.cancel();
        }}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename="extracted-text.txt"
        resultMimeType="text/plain;charset=utf-8"
        resultTitle={
          runner.result
            ? `OCR complete (mean confidence ${Math.round(runner.result.confidence)}%)`
            : undefined
        }
      />

      {runner.result && (
        <pre className="max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900">
          {runner.result.text || '(No text detected)'}
        </pre>
      )}
    </div>
  );
}
