import { useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function WatermarkTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('watermark');
  const runner = useWorkerRunner<Uint8Array>();

  const [kind, setKind] = useState<'text' | 'image'>('text');
  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(44);
  const [angle, setAngle] = useState(-35);
  const [opacity, setOpacity] = useState(0.25);
  const [color, setColor] = useState('#64748b');
  const [tiled, setTiled] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleApply = async () => {
    if (!loaded) return;
    if (kind === 'image' && !imageFile) {
      runner.setError('Please select a PNG or JPG image for the watermark.');
      return;
    }

    await runner.runAsync(async (onProgress) => {
      onProgress(20, 'Loading PDF...');
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);

      let embeddedImg: Awaited<ReturnType<PDFDocument['embedPng']>> | null = null;
      if (kind === 'image' && imageFile) {
        const buf = new Uint8Array(await imageFile.arrayBuffer());
        embeddedImg = imageFile.type.includes('jpeg') || /\.jpe?g$/i.test(imageFile.name)
          ? await doc.embedJpg(buf)
          : await doc.embedPng(buf);
      }

      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16) / 255 || 0;
      const g = parseInt(hex.slice(2, 4), 16) / 255 || 0;
      const b = parseInt(hex.slice(4, 6), 16) / 255 || 0;

      const pages = doc.getPages();
      for (let i = 0; i < pages.length; i++) {
        onProgress(
          20 + Math.round((i / pages.length) * 70),
          `Watermarking page ${i + 1}/${pages.length}...`
        );
        const page = pages[i];
        const { width, height } = page.getSize();

        if (kind === 'text') {
          const safe = text.replace(/[^\x20-\xFF]/g, '?') || 'WATERMARK';
          const tw = font.widthOfTextAtSize(safe, fontSize);
          if (tiled) {
            for (let y = 80; y < height; y += 180) {
              for (let x = 40; x < width; x += Math.max(180, tw + 60)) {
                page.drawText(safe, {
                  x,
                  y,
                  size: fontSize * 0.65,
                  font,
                  color: rgb(r, g, b),
                  opacity,
                  rotate: degrees(angle),
                });
              }
            }
          } else {
            page.drawText(safe, {
              x: Math.max(20, (width - tw) / 2),
              y: height / 2,
              size: fontSize,
              font,
              color: rgb(r, g, b),
              opacity,
              rotate: degrees(angle),
            });
          }
        } else if (embeddedImg) {
          const dims = embeddedImg.scaleToFit(width * 0.45, height * 0.45);
          page.drawImage(embeddedImg, {
            x: (width - dims.width) / 2,
            y: (height - dims.height) / 2,
            width: dims.width,
            height: dims.height,
            opacity,
            rotate: degrees(angle),
          });
        }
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

          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setKind('text')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                kind === 'text'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              Text Watermark
            </button>
            <button
              type="button"
              onClick={() => setKind('image')}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                kind === 'image'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              Image Watermark
            </button>
          </div>

          {kind === 'text' ? (
            <div className="grid gap-4 sm:grid-cols-3 text-sm">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium">Watermark Text</span>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium">Font Size</span>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value) || 40)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          ) : (
            <div className="text-sm">
              <input
                type="file"
                accept="image/png,image/jpeg"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-4 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Opacity ({Math.round(opacity * 100)}%)</span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Angle ({angle}°)</span>
              <input
                type="number"
                min={-180}
                max={180}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            {kind === 'text' && (
              <>
                <label className="space-y-1">
                  <span className="font-medium">Color</span>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="block h-9 w-16"
                  />
                </label>
                <label className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    checked={tiled}
                    onChange={(e) => setTiled(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Tile across page
                </label>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleApply}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Add Watermark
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
          loaded
            ? `${stripPdfExt(loaded.file.name)}-watermarked.pdf`
            : 'watermarked.pdf'
        }
      />
    </div>
  );
}
