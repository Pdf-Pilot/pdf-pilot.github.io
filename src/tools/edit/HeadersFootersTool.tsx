import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function HeadersFootersTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('headers-footers');
  const runner = useWorkerRunner<Uint8Array>();

  const [headerLeft, setHeaderLeft] = useState('');
  const [headerCenter, setHeaderCenter] = useState('{filename}');
  const [headerRight, setHeaderRight] = useState('{date}');
  const [footerLeft, setFooterLeft] = useState('Confidential');
  const [footerCenter, setFooterCenter] = useState('');
  const [footerRight, setFooterRight] = useState('Page {page} of {total}');
  const [fontSize, setFontSize] = useState(10);
  const [margin, setMargin] = useState(24);

  const handleApply = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(25, 'Adding headers and footers...');
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;
      const dateStr = new Date().toLocaleDateString();

      const expand = (tpl: string, pageNum: number) =>
        tpl
          .replace(/\{page\}/g, String(pageNum))
          .replace(/\{total\}/g, String(total))
          .replace(/\{date\}/g, dateStr)
          .replace(/\{filename\}/g, loaded.file.name)
          .replace(/[^\x20-\xFF]/g, '?');

      for (let i = 0; i < total; i++) {
        const page = pages[i];
        const { width, height } = page.getSize();
        const pNum = i + 1;
        const drawSlot = (
          text: string,
          align: 'left' | 'center' | 'right',
          y: number
        ) => {
          if (!text) return;
          const tw = font.widthOfTextAtSize(text, fontSize);
          const x =
            align === 'left'
              ? margin
              : align === 'center'
                ? (width - tw) / 2
                : width - margin - tw;
          page.drawText(text, {
            x,
            y,
            size: fontSize,
            font,
            color: rgb(0.25, 0.28, 0.34),
          });
        };

        drawSlot(expand(headerLeft, pNum), 'left', height - margin - fontSize);
        drawSlot(expand(headerCenter, pNum), 'center', height - margin - fontSize);
        drawSlot(expand(headerRight, pNum), 'right', height - margin - fontSize);
        drawSlot(expand(footerLeft, pNum), 'left', margin);
        drawSlot(expand(footerCenter, pNum), 'center', margin);
        drawSlot(expand(footerRight, pNum), 'right', margin);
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
              Tokens: <code>{'{page}'}</code>, <code>{'{total}'}</code>,{' '}
              <code>{'{date}'}</code>, <code>{'{filename}'}</code>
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

          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <input
              value={headerLeft}
              onChange={(e) => setHeaderLeft(e.target.value)}
              placeholder="Header Left"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={headerCenter}
              onChange={(e) => setHeaderCenter(e.target.value)}
              placeholder="Header Center"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={headerRight}
              onChange={(e) => setHeaderRight(e.target.value)}
              placeholder="Header Right"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={footerLeft}
              onChange={(e) => setFooterLeft(e.target.value)}
              placeholder="Footer Left"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={footerCenter}
              onChange={(e) => setFooterCenter(e.target.value)}
              placeholder="Footer Center"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              value={footerRight}
              onChange={(e) => setFooterRight(e.target.value)}
              placeholder="Footer Right"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <span>Font size:</span>
              <input
                type="number"
                min={6}
                max={24}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value) || 10)}
                className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>Margin (pt):</span>
              <input
                type="number"
                min={8}
                max={72}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value) || 24)}
                className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleApply}
              className="ml-auto rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Add Headers & Footers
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
          loaded ? `${stripPdfExt(loaded.file.name)}-hf.pdf` : 'headers-footers.pdf'
        }
      />
    </div>
  );
}
