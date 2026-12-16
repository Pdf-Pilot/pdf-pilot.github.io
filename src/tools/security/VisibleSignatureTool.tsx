import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { SignatureCreator } from '../../components/SignatureCreator';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function VisibleSignatureTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('visible-signature');
  const runner = useWorkerRunner<Uint8Array>();

  const [signerName, setSignerName] = useState('Jane Doe');
  const [reason, setReason] = useState('Approved & Verified');
  const [pageNum, setPageNum] = useState(1);
  const [corner, setCorner] = useState<'bottom-right' | 'bottom-left'>('bottom-right');
  const [sigDataUrl, setSigDataUrl] = useState<string | null>(null);

  const handleApply = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Embedding visible signature block...');
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const pIdx = Math.max(0, Math.min(doc.getPageCount() - 1, pageNum - 1));
      const page = doc.getPage(pIdx);
      const { width } = page.getSize();

      const boxW = 210;
      const boxH = 74;
      const margin = 28;
      const x = corner === 'bottom-right' ? width - boxW - margin : margin;
      const y = margin;

      page.drawRectangle({
        x,
        y,
        width: boxW,
        height: boxH,
        color: rgb(0.98, 0.99, 1),
        borderColor: rgb(0.15, 0.39, 0.92),
        borderWidth: 1.2,
      });

      if (sigDataUrl) {
        const res = await fetch(sigDataUrl);
        const pngBytes = new Uint8Array(await res.arrayBuffer());
        const emb = await doc.embedPng(pngBytes);
        const dims = emb.scaleToFit(90, 40);
        page.drawImage(emb, {
          x: x + 8,
          y: y + 26,
          width: dims.width,
          height: dims.height,
        });
      }

      const safe = (s: string) => s.replace(/[^\x20-\xFF]/g, '?');
      const textX = sigDataUrl ? x + 104 : x + 10;
      page.drawText(`Digitally signed (visual)`, {
        x: textX,
        y: y + 54,
        size: 7.5,
        font: bold,
        color: rgb(0.15, 0.39, 0.92),
      });
      page.drawText(safe(signerName).slice(0, 26), {
        x: textX,
        y: y + 40,
        size: 9,
        font: bold,
        color: rgb(0.1, 0.12, 0.16),
      });
      page.drawText(safe(reason).slice(0, 30), {
        x: textX,
        y: y + 26,
        size: 7.5,
        font,
        color: rgb(0.3, 0.35, 0.42),
      });
      page.drawText(new Date().toISOString().slice(0, 10), {
        x: textX,
        y: y + 12,
        size: 7.5,
        font,
        color: rgb(0.35, 0.4, 0.48),
      });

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

          <SignatureCreator onSelectSignature={setSigDataUrl} />
          {sigDataUrl && (
            <p className="text-xs font-medium text-emerald-600">
              Signature image attached to block.
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-4 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Signer Name</span>
              <input
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Reason</span>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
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
            <label className="space-y-1">
              <span className="font-medium">Placement</span>
              <select
                value={corner}
                onChange={(e) => setCorner(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleApply}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Add Visible Signature Block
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
          loaded ? `${stripPdfExt(loaded.file.name)}-signed.pdf` : 'signed.pdf'
        }
      />
    </div>
  );
}
