import { useState } from 'react';
import { PDFDocument, PageSizes } from '@cantoo/pdf-lib';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes } from '../../utils/format';

interface ImgPdfResult {
  bytes: Uint8Array;
  pageCount: number;
}

async function fileToPngOrJpgBytes(
  file: File
): Promise<{ kind: 'jpg' | 'png'; bytes: Uint8Array; width: number; height: number }> {
  const buf = await file.arrayBuffer();
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  if (type === 'image/jpeg' || name.endsWith('.jpg') || name.endsWith('.jpeg')) {
    const bmp = await createImageBitmap(new Blob([buf], { type: 'image/jpeg' }));
    const w = bmp.width;
    const h = bmp.height;
    bmp.close();
    return { kind: 'jpg', bytes: new Uint8Array(buf), width: w, height: h };
  }

  if (type === 'image/png' || name.endsWith('.png')) {
    const bmp = await createImageBitmap(new Blob([buf], { type: 'image/png' }));
    const w = bmp.width;
    const h = bmp.height;
    bmp.close();
    return { kind: 'png', bytes: new Uint8Array(buf), width: w, height: h };
  }

  // Decode WebP, BMP, GIF (first frame), or SVG via Image/Canvas into PNG
  const canvas = document.createElement('canvas');
  try {
    if (type === 'image/svg+xml' || name.endsWith('.svg')) {
      const svgText = new TextDecoder().decode(buf);
      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error(`Failed to decode SVG ${file.name}`));
          el.src = url;
        });
        const scale = 2;
        canvas.width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
        canvas.height = Math.max(1, Math.round((img.naturalHeight || 600) * scale));
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      } finally {
        URL.revokeObjectURL(url);
      }
    } else {
      const bmp = await createImageBitmap(file);
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bmp, 0, 0);
      bmp.close();
    }

    const pngBlob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Canvas encode failed'))),
        'image/png'
      )
    );
    return {
      kind: 'png',
      bytes: new Uint8Array(await pngBlob.arrayBuffer()),
      width: canvas.width,
      height: canvas.height,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export default function ImagesToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<ImgPdfResult>();

  const [files, setFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<'fit-image' | 'a4' | 'letter'>('a4');
  const [margin, setMargin] = useState(24);

  const handleAdd = (incoming: File[]) => {
    setFiles((prev) => [...prev, ...incoming]);
    for (const f of incoming) recordRecentFile(f.name, f.size, 'images-to-pdf');
    runner.clearOutput();
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const next = [...prev];
      const t = idx + dir;
      if (t < 0 || t >= next.length) return prev;
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
    runner.clearOutput();
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    await runner.runAsync(async (onProgress) => {
      const doc = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        onProgress(
          Math.round((i / files.length) * 90),
          `Embedding ${files[i].name} (${i + 1}/${files.length})...`
        );
        const decoded = await fileToPngOrJpgBytes(files[i]);
        const embedded =
          decoded.kind === 'jpg'
            ? await doc.embedJpg(decoded.bytes)
            : await doc.embedPng(decoded.bytes);

        if (pageMode === 'fit-image') {
          const page = doc.addPage([decoded.width, decoded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: decoded.width,
            height: decoded.height,
          });
        } else {
          const [pw, ph] =
            pageMode === 'letter' ? PageSizes.Letter : PageSizes.A4;
          const isLandscape = decoded.width > decoded.height;
          const pageW = isLandscape ? ph : pw;
          const pageH = isLandscape ? pw : ph;
          const page = doc.addPage([pageW, pageH]);
          const availW = Math.max(40, pageW - margin * 2);
          const availH = Math.max(40, pageH - margin * 2);
          const scale = Math.min(availW / decoded.width, availH / decoded.height);
          const drawW = decoded.width * scale;
          const drawH = decoded.height * scale;
          page.drawImage(embedded, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }
      const bytes = await doc.save({ useObjectStreams: true });
      return { bytes, pageCount: doc.getPageCount() };
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,image/bmp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.bmp,.gif,.svg"
        multiple
        selectedFiles={files}
        onFiles={handleAdd}
        label="Drop images (JPG, PNG, WebP, BMP, GIF, SVG)"
        disabled={runner.progress !== null}
      />

      {files.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold">
              {files.length} image(s) queued
            </span>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <select
                value={pageMode}
                onChange={(e) =>
                  setPageMode(e.target.value as 'fit-image' | 'a4' | 'letter')
                }
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="a4">A4 (auto-orient)</option>
                <option value="letter">Letter (auto-orient)</option>
                <option value="fit-image">Original image size</option>
              </select>
              {pageMode !== 'fit-image' && (
                <label className="flex items-center gap-1.5 text-xs">
                  <span>Margin:</span>
                  <input
                    type="number"
                    min={0}
                    max={72}
                    value={margin}
                    onChange={(e) => setMargin(Number(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              )}
            </div>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {files.map((f, idx) => (
              <li
                key={`${f.name}-${idx}`}
                className="flex items-center justify-between gap-2 py-2 text-sm"
              >
                <span className="truncate">
                  {idx + 1}. {f.name}{' '}
                  <span className="text-xs text-slate-400">
                    ({formatBytes(f.size)})
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === files.length - 1}
                    onClick={() => move(idx, 1)}
                    className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFiles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleConvert}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Create PDF from {files.length} Image(s)
          </button>
        </div>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename="images.pdf"
        resultTitle={
          runner.result
            ? `Created PDF with ${runner.result.pageCount} page(s)`
            : undefined
        }
      />
    </div>
  );
}
