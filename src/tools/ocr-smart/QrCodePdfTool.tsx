import { useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';

export default function QrCodePdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const [mode, setMode] = useState<'add' | 'read'>('add');

  const addRunner = useWorkerRunner<Uint8Array>();
  const readRunner = useWorkerRunner<Array<{ source: string; data: string }>>();

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [qrText, setQrText] = useState('https://example.com');
  const [pageNum, setPageNum] = useState(1);
  const [sizePt, setSizePt] = useState(96);
  const [corner, setCorner] = useState<'bottom-right' | 'bottom-left' | 'top-right'>('bottom-right');

  const handleAddQr = async () => {
    if (!pdfFile || !qrText.trim()) return;
    await addRunner.runAsync(async (onProgress) => {
      onProgress(30, 'Generating QR code...');
      const dataUrl = await QRCode.toDataURL(qrText, {
        width: 512,
        margin: 1,
      });
      const qrPng = new Uint8Array(await (await fetch(dataUrl)).arrayBuffer());

      const doc = await PDFDocument.load(await pdfFile.arrayBuffer());
      const emb = await doc.embedPng(qrPng);
      const pIdx = Math.max(0, Math.min(doc.getPageCount() - 1, pageNum - 1));
      const page = doc.getPage(pIdx);
      const { width, height } = page.getSize();
      const m = 24;
      const x = corner.endsWith('left') ? m : width - sizePt - m;
      const y = corner.startsWith('top') ? height - sizePt - m : m;

      page.drawImage(emb, { x, y, width: sizePt, height: sizePt });
      return doc.save({ useObjectStreams: true });
    });
  };

  const handleReadQr = async (files: File[]) => {
    const f = files[0];
    recordRecentFile(f.name, f.size, 'qr-code-pdf');
    await readRunner.runAsync(async (onProgress) => {
      const found: Array<{ source: string; data: string }> = [];
      const canvas = document.createElement('canvas');

      try {
        if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
          const doc = await loadPdfJsDocument(await f.arrayBuffer());
          try {
            for (let p = 1; p <= doc.numPages; p++) {
              onProgress(
                Math.round(((p - 1) / doc.numPages) * 90),
                `Scanning page ${p}/${doc.numPages} for QR codes...`
              );
              await renderPageToCanvas(doc, p, canvas, 2);
              const ctx = canvas.getContext('2d')!;
              const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const decoded = jsQR(img.data, canvas.width, canvas.height);
              if (decoded) {
                found.push({ source: `Page ${p}`, data: decoded.data });
              }
            }
          } finally {
            await destroyPdfJsDocument(doc);
          }
        } else {
          onProgress(40, 'Scanning image for QR code...');
          const bmp = await createImageBitmap(f);
          canvas.width = bmp.width;
          canvas.height = bmp.height;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(bmp, 0, 0);
          bmp.close();
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = jsQR(img.data, canvas.width, canvas.height);
          if (decoded) {
            found.push({ source: f.name, data: decoded.data });
          }
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }

      if (found.length === 0) {
        throw new Error('No QR codes detected.');
      }
      return found;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('add')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            mode === 'add'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          Add QR Code to PDF
        </button>
        <button
          type="button"
          onClick={() => setMode('read')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${
            mode === 'read'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          Read QR Code from PDF / Image
        </button>
      </div>

      {mode === 'add' ? (
        <div className="space-y-4">
          <FileDropzone
            selectedFiles={pdfFile ? [pdfFile] : []}
            onFiles={(files) => {
              setPdfFile(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'qr-code-pdf');
              addRunner.clearOutput();
            }}
          />

          {pdfFile && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="grid gap-3 sm:grid-cols-4 text-sm">
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-medium">QR Code Content / URL</span>
                  <input
                    value={qrText}
                    onChange={(e) => setQrText(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-medium">Page #</span>
                  <input
                    type="number"
                    min={1}
                    value={pageNum}
                    onChange={(e) => setPageNum(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-medium">Size (pt)</span>
                  <input
                    type="number"
                    min={36}
                    max={240}
                    value={sizePt}
                    onChange={(e) => setSizePt(Number(e.target.value) || 96)}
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
                  disabled={addRunner.progress !== null}
                  onClick={handleAddQr}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Stamp QR Code onto PDF
                </button>
              </div>
            </div>
          )}

          <ToolStatusArea
            progress={addRunner.progress}
            statusMsg={addRunner.statusMsg}
            error={addRunner.error}
            resultBytes={addRunner.result}
            resultFilename={
              pdfFile ? `${stripPdfExt(pdfFile.name)}-qr.pdf` : 'qr.pdf'
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          <FileDropzone
            accept=".pdf,application/pdf,image/*"
            onFiles={handleReadQr}
            label="Drop a PDF or image to scan for QR codes"
          />

          <ToolStatusArea
            progress={readRunner.progress}
            statusMsg={readRunner.statusMsg}
            error={readRunner.error}
          />

          {readRunner.result && (
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {readRunner.result.map((item, idx) => (
                <div key={idx} className="p-4 text-sm">
                  <div className="text-xs font-semibold text-slate-500">
                    {item.source}
                  </div>
                  <div className="mt-1 break-all font-mono">{item.data}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
