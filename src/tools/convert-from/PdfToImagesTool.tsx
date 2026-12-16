import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { PageSelector } from '../../components/PageSelector';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { formatPageRanges } from '../../utils/pageRange';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';

export type ImageExportFormat = 'jpeg' | 'png' | 'webp';

interface ExportResult {
  bytes: Uint8Array;
  filename: string;
  mimeType: string;
  count: number;
}

export function PdfToImagesTool({
  toolId,
  defaultFormat = 'jpeg',
  forceZip = false,
}: {
  toolId: string;
  defaultFormat?: ImageExportFormat;
  forceZip?: boolean;
}) {
  const { loaded, loading, loadError, loadFile, reset } = usePdfFile(toolId);
  const runner = useWorkerRunner<ExportResult>();

  const [format, setFormat] = useState<ImageExportFormat>(defaultFormat);
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(0.88);
  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');
  const cancelRef = useRef(false);

  useEffect(() => {
    if (loaded) {
      const all = Array.from({ length: loaded.pageCount }, (_, i) => i + 1);
      setSelected(all);
      setRangeText(formatPageRanges(all));
    }
  }, [loaded]);

  const handleExport = async () => {
    if (!loaded || selected.length === 0) return;
    cancelRef.current = false;

    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      const canvas = document.createElement('canvas');
      const scale = dpi / 72;
      const mime =
        format === 'png'
          ? 'image/png'
          : format === 'webp'
            ? 'image/webp'
            : 'image/jpeg';
      const ext = format === 'jpeg' ? 'jpg' : format;
      const baseName = stripPdfExt(loaded.file.name);

      try {
        if (selected.length === 1 && !forceZip) {
          const p = selected[0];
          onProgress(30, `Rendering page ${p} at ${dpi} DPI...`);
          await renderPageToCanvas(doc, p, canvas, scale);
          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Image encode failed'))),
              mime,
              quality
            )
          );
          const bytes = new Uint8Array(await blob.arrayBuffer());
          onProgress(100, 'Complete');
          return {
            bytes,
            filename: `${baseName}_page-${p}.${ext}`,
            mimeType: mime,
            count: 1,
          };
        }

        const zip = new JSZip();
        for (let i = 0; i < selected.length; i++) {
          if (cancelRef.current) {
            const err = new Error('Cancelled by user.');
            err.name = 'AbortError';
            throw err;
          }
          const p = selected[i];
          onProgress(
            Math.round((i / selected.length) * 88),
            `Rendering page ${p} (${i + 1}/${selected.length}) at ${dpi} DPI...`
          );
          await renderPageToCanvas(doc, p, canvas, scale);
          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Image encode failed'))),
              mime,
              quality
            )
          );
          const bytes = new Uint8Array(await blob.arrayBuffer());
          zip.file(
            `${baseName}_page-${String(p).padStart(3, '0')}.${ext}`,
            bytes
          );
        }

        onProgress(92, 'Creating ZIP archive...');
        const zipBytes = await zip.generateAsync({ type: 'uint8array' });
        onProgress(100, 'Complete');
        return {
          bytes: zipBytes,
          filename: `${baseName}_${ext}_${dpi}dpi.zip`,
          mimeType: 'application/zip',
          count: selected.length,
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

          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Image Format</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as ImageExportFormat)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="jpeg">JPG / JPEG</option>
                <option value="png">PNG (lossless)</option>
                <option value="webp">WebP</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium">Resolution (DPI)</span>
              <select
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={72}>72 DPI (Screen)</option>
                <option value={150}>150 DPI (Standard)</option>
                <option value={200}>200 DPI (Sharp)</option>
                <option value={300}>300 DPI (Print)</option>
              </select>
            </label>

            {format !== 'png' && (
              <label className="space-y-1">
                <span className="font-medium">
                  Quality ({Math.round(quality * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={1}
                  step={0.04}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </label>
            )}
          </div>

          <PageSelector
            totalPages={loaded.pageCount}
            selectedPages={selected}
            onChange={setSelected}
            rangeInput={rangeText}
            onRangeInputChange={setRangeText}
          />

          <button
            type="button"
            disabled={selected.length === 0 || runner.progress !== null}
            onClick={handleExport}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Convert {selected.length} Page(s) to {format.toUpperCase()}
          </button>
        </div>
      )}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={() => {
          cancelRef.current = true;
          runner.cancel();
        }}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename={runner.result?.filename}
        resultMimeType={runner.result?.mimeType}
        resultTitle={
          runner.result
            ? `Exported ${runner.result.count} page image(s)`
            : undefined
        }
      />
    </div>
  );
}
