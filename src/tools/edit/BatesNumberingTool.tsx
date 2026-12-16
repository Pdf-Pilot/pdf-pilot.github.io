import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function BatesNumberingTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('bates-numbering');
  const runner = useWorkerRunner<Uint8Array>();

  const [prefix, setPrefix] = useState('EXH-');
  const [startNum, setStartNum] = useState(1);
  const [digits, setDigits] = useState(6);
  const [suffix, setSuffix] = useState('');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left' | 'top-right'>('bottom-right');

  const handleApply = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(30, 'Applying Bates numbers...');
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.CourierBold);
      const pages = doc.getPages();
      const fontSize = 10;
      const margin = 24;

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const { width, height } = page.getSize();
        const label = `${prefix}${String(startNum + i).padStart(digits, '0')}${suffix}`.replace(
          /[^\x20-\xFF]/g,
          '?'
        );
        const tw = font.widthOfTextAtSize(label, fontSize);
        const x = position.endsWith('left') ? margin : width - margin - tw;
        const y = position.startsWith('top') ? height - margin - fontSize : margin;
        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.1, 0.12, 0.16),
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
              Preview: {prefix}
              {String(startNum).padStart(digits, '0')}
              {suffix}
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

          <div className="grid gap-3 sm:grid-cols-5 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Prefix</span>
              <input
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Start #</span>
              <input
                type="number"
                min={0}
                value={startNum}
                onChange={(e) => setStartNum(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Digits</span>
              <input
                type="number"
                min={1}
                max={12}
                value={digits}
                onChange={(e) => setDigits(Math.max(1, Number(e.target.value) || 6))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Suffix</span>
              <input
                value={suffix}
                onChange={(e) => setSuffix(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Position</span>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleApply}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Apply Bates Numbering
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
          loaded ? `${stripPdfExt(loaded.file.name)}-bates.pdf` : 'bates.pdf'
        }
      />
    </div>
  );
}
