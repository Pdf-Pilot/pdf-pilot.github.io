import { useState } from 'react';
import { PDFDocument, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function BackgroundColorTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('background-color');
  const runner = useWorkerRunner<Uint8Array>();
  const [color, setColor] = useState('#fef9c3');

  const handleApply = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(20, 'Painting page backgrounds...');
      const src = await PDFDocument.load(loaded.bytes);
      const out = await PDFDocument.create();
      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16) / 255 || 1;
      const g = parseInt(hex.slice(2, 4), 16) / 255 || 1;
      const b = parseInt(hex.slice(4, 6), 16) / 255 || 1;

      const total = src.getPageCount();
      for (let i = 0; i < total; i++) {
        onProgress(
          20 + Math.round((i / total) * 70),
          `Updating page ${i + 1}/${total}...`
        );
        const srcPage = src.getPage(i);
        const { width, height } = srcPage.getSize();
        const emb = await out.embedPage(srcPage);
        const newPage = out.addPage([width, height]);
        newPage.drawRectangle({
          x: 0,
          y: 0,
          width,
          height,
          color: rgb(r, g, b),
        });
        newPage.drawPage(emb, { x: 0, y: 0, width, height });
      }
      return out.save({ useObjectStreams: true });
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex items-center gap-3 text-sm font-medium">
            <span>Background Color:</span>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-14 rounded"
            />
            <span className="font-mono text-xs text-slate-500">{color}</span>
          </label>
          <div className="flex items-center gap-3">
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
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleApply}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Apply Background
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
          loaded ? `${stripPdfExt(loaded.file.name)}-bg.pdf` : 'background.pdf'
        }
      />
    </div>
  );
}
