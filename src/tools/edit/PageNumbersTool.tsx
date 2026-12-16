import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function PageNumbersTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('page-numbers');
  const runner = useWorkerRunner<Uint8Array>();

  const [position, setPosition] = useState<
    'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-center'
  >('bottom-center');
  const [startNum, setStartNum] = useState(1);
  const [format, setFormat] = useState<'n' | 'page-n' | 'n-of-total'>('n-of-total');
  const [fontSize, setFontSize] = useState(11);

  const handleApply = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(30, 'Numbering pages...');
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;

      for (let i = 0; i < total; i++) {
        const page = pages[i];
        const { width, height } = page.getSize();
        const num = startNum + i;
        const label =
          format === 'n'
            ? String(num)
            : format === 'page-n'
              ? `Page ${num}`
              : `${num} / ${startNum + total - 1}`;
        const tw = font.widthOfTextAtSize(label, fontSize);
        const margin = 24;

        const x = position.endsWith('left')
          ? margin
          : position.endsWith('right')
            ? width - margin - tw
            : (width - tw) / 2;
        const y = position.startsWith('top') ? height - margin - fontSize : margin;

        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.2, 0.22, 0.28),
        });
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

          <div className="grid gap-4 sm:grid-cols-4 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Position</span>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-center">Top Center</option>
                <option value="top-right">Top Right</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Format</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="n-of-total">1 / N</option>
                <option value="page-n">Page 1</option>
                <option value="n">1</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Start At</span>
              <input
                type="number"
                min={1}
                value={startNum}
                onChange={(e) => setStartNum(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Font Size</span>
              <input
                type="number"
                min={7}
                max={24}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value) || 11)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleApply}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Add Page Numbers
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
          loaded ? `${stripPdfExt(loaded.file.name)}-numbered.pdf` : 'numbered.pdf'
        }
      />
    </div>
  );
}
