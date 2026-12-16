import { useRef, useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes, stripPdfExt } from '../../utils/format';
import { runWasmCliJob } from '../../workers/wasmCliRunner';

type BatchOp =
  | 'rotate-90'
  | 'rotate-180'
  | 'watermark'
  | 'sanitize'
  | 'compress-ebook'
  | 'grayscale'
  | 'linearize'
  | 'protect';

export default function BatchProcessTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [files, setFiles] = useState<File[]>([]);
  const [op, setOp] = useState<BatchOp>('compress-ebook');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [password, setPassword] = useState('');
  const cancelRef = useRef(false);

  const handleRun = async () => {
    if (files.length === 0) return;
    if (op === 'protect' && !password) {
      runner.setError('Enter a password for batch AES-256 protection.');
      return;
    }
    cancelRef.current = false;

    await runner.runAsync(async (onProgress) => {
      const zip = new JSZip();

      for (let i = 0; i < files.length; i++) {
        if (cancelRef.current) {
          const err = new Error('Cancelled by user.');
          err.name = 'AbortError';
          throw err;
        }
        const f = files[i];
        onProgress(
          Math.round((i / files.length) * 90),
          `Processing ${f.name} (${i + 1}/${files.length})...`
        );
        const inputBytes = new Uint8Array(await f.arrayBuffer());
        let outBytes: Uint8Array;

        if (op === 'rotate-90' || op === 'rotate-180') {
          const delta = op === 'rotate-90' ? 90 : 180;
          const doc = await PDFDocument.load(inputBytes);
          for (const p of doc.getPages()) {
            p.setRotation(degrees((p.getRotation().angle + delta) % 360));
          }
          outBytes = await doc.save({ useObjectStreams: true });
        } else if (op === 'watermark') {
          const doc = await PDFDocument.load(inputBytes);
          const font = await doc.embedFont(StandardFonts.HelveticaBold);
          const safe = watermarkText.replace(/[^\x20-\xFF]/g, '?') || 'WATERMARK';
          for (const p of doc.getPages()) {
            const { width, height } = p.getSize();
            const tw = font.widthOfTextAtSize(safe, 38);
            p.drawText(safe, {
              x: Math.max(20, (width - tw) / 2),
              y: height / 2,
              size: 38,
              font,
              color: rgb(0.45, 0.5, 0.55),
              opacity: 0.25,
              rotate: degrees(-35),
            });
          }
          outBytes = await doc.save({ useObjectStreams: true });
        } else if (op === 'sanitize') {
          const src = await PDFDocument.load(inputBytes);
          const clean = await PDFDocument.create();
          const copied = await clean.copyPages(src, src.getPageIndices());
          for (const p of copied) clean.addPage(p);
          outBytes = await clean.save({ useObjectStreams: true });
        } else if (op === 'compress-ebook' || op === 'grayscale') {
          const args = [
            '-sDEVICE=pdfwrite',
            '-dCompatibilityLevel=1.4',
            '-dNOPAUSE',
            '-dQUIET',
            '-dBATCH',
            ...(op === 'compress-ebook'
              ? ['-dPDFSETTINGS=/ebook']
              : [
                  '-sColorConversionStrategy=Gray',
                  '-dProcessColorModel=/DeviceGray',
                ]),
            '-sOutputFile=/output.pdf',
            '/input.pdf',
          ];
          const res = await runWasmCliJob('ghostscript', args, {
            files: [{ name: '/input.pdf', data: inputBytes }],
            outputs: ['/output.pdf'],
          }).promise;
          const out = res.files.find((x) => x.name === '/output.pdf');
          if (!out) throw new Error(`Ghostscript failed on ${f.name}`);
          outBytes = out.data;
        } else {
          // linearize or protect via qpdf
          const args =
            op === 'linearize'
              ? ['--linearize', '/input.pdf', '/output.pdf']
              : [
                  '/input.pdf',
                  '/output.pdf',
                  '--encrypt',
                  password,
                  password,
                  '256',
                  '--',
                ];
          const res = await runWasmCliJob('qpdf', args, {
            files: [{ name: '/input.pdf', data: inputBytes }],
            outputs: ['/output.pdf'],
          }).promise;
          const out = res.files.find((x) => x.name === '/output.pdf');
          if (!out) throw new Error(`QPDF failed on ${f.name}`);
          outBytes = out.data;
        }

        zip.file(`${stripPdfExt(f.name)}_${op}.pdf`, outBytes);
      }

      onProgress(95, 'Creating ZIP archive...');
      return zip.generateAsync({ type: 'uint8array' });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        selectedFiles={files}
        onFiles={(incoming) => {
          setFiles((prev) => [...prev, ...incoming]);
          for (const f of incoming) recordRecentFile(f.name, f.size, 'batch-process');
          runner.clearOutput();
        }}
        disabled={runner.progress !== null}
      />

      {files.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {files.length} file(s) queued (
              {formatBytes(files.reduce((a, b) => a + b.size, 0))})
            </span>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                runner.clearOutput();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Clear queue
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Batch Action</span>
              <select
                value={op}
                onChange={(e) => setOp(e.target.value as BatchOp)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="compress-ebook">Compress PDF (eBook 150 DPI)</option>
                <option value="grayscale">Convert to Grayscale</option>
                <option value="linearize">Linearize (Fast Web View)</option>
                <option value="sanitize">Sanitize &amp; Strip Metadata</option>
                <option value="rotate-90">Rotate 90° Clockwise</option>
                <option value="rotate-180">Rotate 180°</option>
                <option value="watermark">Add Text Watermark</option>
                <option value="protect">Password Protect (AES-256)</option>
              </select>
            </label>

            {op === 'watermark' && (
              <label className="space-y-1">
                <span className="font-medium">Watermark Text</span>
                <input
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            )}

            {op === 'protect' && (
              <label className="space-y-1">
                <span className="font-medium">Encryption Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            )}
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Process {files.length} PDF(s) &amp; Download ZIP
          </button>
        </div>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={() => {
          cancelRef.current = true;
          runner.cancel();
        }}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename="batch-output.zip"
        resultMimeType="application/zip"
      />
    </div>
  );
}
