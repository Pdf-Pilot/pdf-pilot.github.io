import { useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { escapeXml } from '../../utils/pdfExtract';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';

interface SvgResult {
  bytes: Uint8Array;
  filename: string;
  mimeType: string;
  count: number;
}

export default function PdfToSvgTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('pdf-to-svg');
  const runner = useWorkerRunner<SvgResult>();
  const [includeGraphics, setIncludeGraphics] = useState(true);
  const [dpi, setDpi] = useState(144);

  const handleConvert = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      const canvas = document.createElement('canvas');
      const zip = new JSZip();
      const base = stripPdfExt(loaded.file.name);
      const scale = dpi / 72;

      try {
        for (let p = 1; p <= doc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / doc.numPages) * 88),
            `Building SVG for page ${p}/${doc.numPages}...`
          );
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale: 1 });
          const textContent = await page.getTextContent();

          let imageLayer = '';
          if (includeGraphics) {
            await renderPageToCanvas(doc, p, canvas, scale);
            const dataUrl = canvas.toDataURL('image/png');
            imageLayer = `  <image href="${dataUrl}" x="0" y="0" width="${vp.width}" height="${vp.height}" />\n`;
          } else {
            imageLayer = `  <rect width="${vp.width}" height="${vp.height}" fill="#ffffff" />\n`;
          }

          const textEls: string[] = [];
          for (const item of textContent.items) {
            if (!('str' in item) || !item.str.trim()) continue;
            const tr = item.transform;
            const fontSize = Math.max(4, Math.hypot(tr[0], tr[1]));
            const x = tr[4];
            const y = vp.height - tr[5];
            const fill = includeGraphics ? 'transparent' : '#111827';
            textEls.push(
              `    <text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${fontSize.toFixed(2)}" font-family="sans-serif" fill="${fill}">${escapeXml(item.str)}</text>`
            );
          }

          page.cleanup();
          const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vp.width} ${vp.height}" width="${vp.width}" height="${vp.height}">
${imageLayer}  <g>
${textEls.join('\n')}
  </g>
</svg>`;
          zip.file(`${base}_page-${String(p).padStart(3, '0')}.svg`, svg);
        }

        if (doc.numPages === 1) {
          const singleFile = Object.values(zip.files)[0];
          const text = await singleFile.async('uint8array');
          return {
            bytes: text,
            filename: `${base}.svg`,
            mimeType: 'image/svg+xml;charset=utf-8',
            count: 1,
          };
        }

        const zipBytes = await zip.generateAsync({ type: 'uint8array' });
        return {
          bytes: zipBytes,
          filename: `${base}-svg.zip`,
          mimeType: 'application/zip',
          count: doc.numPages,
        };
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(doc);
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

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeGraphics}
                onChange={(e) => setIncludeGraphics(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Embed page graphics + selectable vector text overlay
            </label>
            {includeGraphics && (
              <label className="flex items-center gap-2">
                <span>Graphics DPI:</span>
                <select
                  value={dpi}
                  onChange={(e) => setDpi(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value={96}>96 DPI</option>
                  <option value={144}>144 DPI</option>
                  <option value={216}>216 DPI</option>
                </select>
              </label>
            )}
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleConvert}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Export SVG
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
        resultBytes={runner.result?.bytes}
        resultFilename={runner.result?.filename}
        resultMimeType={runner.result?.mimeType}
      />
    </div>
  );
}
