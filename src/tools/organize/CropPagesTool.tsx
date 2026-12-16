import { useEffect, useState } from 'react';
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
  renderPageToDataUrl,
} from '../../utils/pdfjs';
import { runPdfLibJob } from '../../workers/workerClient';

interface CropResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function CropPagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('crop-pages');
  const runner = useWorkerRunner<CropResult>();

  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');
  const [top, setTop] = useState(20);
  const [right, setRight] = useState(20);
  const [bottom, setBottom] = useState(20);
  const [left, setLeft] = useState(20);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded) {
      setPreviewUrl(null);
      return;
    }
    const all = Array.from({ length: loaded.pageCount }, (_, i) => i + 1);
    setSelected(all);
    setRangeText(formatPageRanges(all));

    let active = true;
    loadPdfJsDocument(loaded.bytes)
      .then(async (doc) => {
        try {
          const res = await renderPageToDataUrl(doc, 1, { scale: 0.7 });
          if (active) setPreviewUrl(res.dataUrl);
        } finally {
          await destroyPdfJsDocument(doc);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [loaded]);

  const firstSize = loaded?.pageSizes[0] ?? { width: 595, height: 842 };

  const handleCrop = async () => {
    if (!loaded) return;
    const targets = (
      selected.length > 0
        ? selected
        : Array.from({ length: loaded.pageCount }, (_, i) => i + 1)
    ).map((p) => p - 1);

    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<CropResult>(
        'crop',
        {
          bytes: bytesCopy,
          targetIndices: targets,
          margins: { top, right, bottom, left },
        },
        { transfer: [bytesCopy], onProgress }
      )
    );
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
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Crop Margins (points, 72 pt = 1 in)</h2>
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

            <div className="grid grid-cols-2 gap-3 text-sm">
              {(
                [
                  ['Top (pt)', top, setTop],
                  ['Right (pt)', right, setRight],
                  ['Bottom (pt)', bottom, setBottom],
                  ['Left (pt)', left, setLeft],
                ] as const
              ).map(([label, val, setter]) => (
                <label key={label} className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={400}
                    value={val}
                    onChange={(e) =>
                      setter(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              ))}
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
              disabled={runner.progress !== null}
              onClick={handleCrop}
              className="w-full rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Apply Crop
            </button>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-2 text-xs text-slate-500">
              Page 1 Crop Preview ({Math.round(firstSize.width)} ×{' '}
              {Math.round(firstSize.height)} pt)
            </p>
            {previewUrl && (
              <div className="relative inline-block overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
                <img
                  src={previewUrl}
                  alt="Page 1 crop preview"
                  className="max-h-96 object-contain"
                />
                <div
                  className="pointer-events-none absolute border-2 border-dashed border-rose-500 bg-rose-500/10"
                  style={{
                    top: `${Math.min(45, (top / firstSize.height) * 100)}%`,
                    right: `${Math.min(45, (right / firstSize.width) * 100)}%`,
                    bottom: `${Math.min(45, (bottom / firstSize.height) * 100)}%`,
                    left: `${Math.min(45, (left / firstSize.width) * 100)}%`,
                  }}
                />
              </div>
            )}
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
        resultBytes={runner.result?.bytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-cropped.pdf` : 'cropped.pdf'
        }
      />
    </div>
  );
}
