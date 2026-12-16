import { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import JsBarcode from 'jsbarcode';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function BarcodePdfTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('barcode-pdf');
  const runner = useWorkerRunner<Uint8Array>();

  const [value, setValue] = useState('PDF-TOOLKIT-2026');
  const [format, setFormat] = useState<'CODE128' | 'CODE39' | 'EAN13' | 'UPC'>('CODE128');
  const [pageNum, setPageNum] = useState(1);
  const [corner, setCorner] = useState<'bottom-right' | 'bottom-left' | 'top-right'>('bottom-right');

  const handleApply = async () => {
    if (!loaded || !value.trim()) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(30, 'Generating barcode...');
      const canvas = document.createElement('canvas');
      try {
        JsBarcode(canvas, value.trim(), {
          format,
          displayValue: true,
          fontSize: 16,
          margin: 10,
          background: '#ffffff',
          lineColor: '#000000',
        });
        const blob = await new Promise<Blob>((res, rej) =>
          canvas.toBlob(
            (b) => (b ? res(b) : rej(new Error('Barcode render failed'))),
            'image/png'
          )
        );
        const pngBytes = new Uint8Array(await blob.arrayBuffer());

        const doc = await PDFDocument.load(loaded.bytes);
        const emb = await doc.embedPng(pngBytes);
        const pIdx = Math.max(0, Math.min(doc.getPageCount() - 1, pageNum - 1));
        const page = doc.getPage(pIdx);
        const { width, height } = page.getSize();
        const dims = emb.scaleToFit(180, 72);
        const m = 24;
        const x = corner.endsWith('left') ? m : width - dims.width - m;
        const y = corner.startsWith('top') ? height - dims.height - m : m;

        page.drawImage(emb, {
          x,
          y,
          width: dims.width,
          height: dims.height,
        });
        return doc.save({ useObjectStreams: true });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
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
            <span className="text-sm font-semibold">{loaded.file.name}</span>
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

          <div className="grid gap-3 sm:grid-cols-4 text-sm">
            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium">Barcode Value</span>
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Symbology</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="CODE128">CODE128</option>
                <option value="CODE39">CODE39</option>
                <option value="EAN13">EAN-13 (12/13 digits)</option>
                <option value="UPC">UPC-A (11/12 digits)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Page #</span>
              <input
                type="number"
                min={1}
                max={loaded.pageCount}
                value={pageNum}
                onChange={(e) => setPageNum(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={corner}
              onChange={(e) => setCorner(e.target.value as any)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="top-right">Top Right</option>
            </select>
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleApply}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Stamp Barcode onto PDF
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
          loaded ? `${stripPdfExt(loaded.file.name)}-barcode.pdf` : 'barcode.pdf'
        }
      />
    </div>
  );
}
