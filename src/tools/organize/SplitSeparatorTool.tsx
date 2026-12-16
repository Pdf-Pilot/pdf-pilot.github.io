import { useRef, useState } from 'react';
import jsQR from 'jsqr';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';
import { runPdfLibJob } from '../../workers/workerClient';

type SeparatorKind = 'blank' | 'dark' | 'qr';

interface SplitSepResult {
  zipBytes: ArrayBuffer;
  files: Array<{ name: string; pageCount: number; size: number }>;
  separators: number[];
}

export default function SplitSeparatorTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('split-separator');
  const runner = useWorkerRunner<SplitSepResult>();

  const [kind, setKind] = useState<SeparatorKind>('blank');
  const [qrPrefix, setQrPrefix] = useState('');
  const [discardSeparator, setDiscardSeparator] = useState(true);
  const cancelRef = useRef(false);

  const handleRun = async () => {
    if (!loaded) return;
    cancelRef.current = false;

    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      const canvas = document.createElement('canvas');
      const separators: number[] = [];

      try {
        const scale = kind === 'qr' ? 1.2 : 0.35;
        for (let p = 1; p <= doc.numPages; p++) {
          if (cancelRef.current) {
            const err = new Error('Cancelled by user.');
            err.name = 'AbortError';
            throw err;
          }
          onProgress(
            Math.round(((p - 1) / doc.numPages) * 70),
            `Scanning page ${p} of ${doc.numPages}...`
          );
          await renderPageToCanvas(doc, p, canvas, scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          const totalPixels = canvas.width * canvas.height;

          let isSeparator = false;
          if (kind === 'blank') {
            let nonWhite = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245) {
                nonWhite += 1;
              }
            }
            isSeparator = (nonWhite / Math.max(1, totalPixels)) * 100 < 0.4;
          } else if (kind === 'dark') {
            let darkPixels = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (data[i] < 90 && data[i + 1] < 90 && data[i + 2] < 90) {
                darkPixels += 1;
              }
            }
            isSeparator = (darkPixels / Math.max(1, totalPixels)) * 100 > 65;
          } else {
            const qr = jsQR(data, canvas.width, canvas.height);
            if (qr) {
              isSeparator = qrPrefix
                ? qr.data.startsWith(qrPrefix)
                : true;
            }
          }

          if (isSeparator) separators.push(p);
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(doc);
      }

      const sepSet = new Set(separators);
      const groups: Array<{ name: string; pages: number[] }> = [];
      const baseName = stripPdfExt(loaded.file.name);
      let currentPages: number[] = [];

      for (let p = 1; p <= loaded.pageCount; p++) {
        if (sepSet.has(p)) {
          if (currentPages.length > 0) {
            groups.push({
              name: `${baseName}_doc-${String(groups.length + 1).padStart(2, '0')}.pdf`,
              pages: currentPages,
            });
            currentPages = [];
          }
          if (!discardSeparator) {
            currentPages.push(p - 1);
          }
        } else {
          currentPages.push(p - 1);
        }
      }
      if (currentPages.length > 0) {
        groups.push({
          name: `${baseName}_doc-${String(groups.length + 1).padStart(2, '0')}.pdf`,
          pages: currentPages,
        });
      }

      if (groups.length === 0) {
        throw new Error('No output pages remained after separator filtering.');
      }

      onProgress(80, `Creating ${groups.length} split PDFs...`);
      const bytesCopy = loaded.bytes.slice().buffer;
      const handle = runPdfLibJob<{
        zipBytes: ArrayBuffer;
        files: Array<{ name: string; pageCount: number; size: number }>;
      }>(
        'split',
        { bytes: bytesCopy, groups },
        { transfer: [bytesCopy] }
      );
      const res = await handle.promise;
      onProgress(100, 'Complete');
      return { ...res, separators };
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

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Separator Page Type</span>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as SeparatorKind)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="blank">Blank separator sheet</option>
                <option value="dark">Dark / black separator sheet (&gt;65% ink)</option>
                <option value="qr">QR-code separator sheet</option>
              </select>
            </label>

            {kind === 'qr' && (
              <label className="space-y-1">
                <span className="font-medium">Optional QR prefix filter</span>
                <input
                  type="text"
                  value={qrPrefix}
                  onChange={(e) => setQrPrefix(e.target.value)}
                  placeholder="Any QR code if empty"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={discardSeparator}
              onChange={(e) => setDiscardSeparator(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Discard separator sheets from output PDFs
          </label>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Detect Separators & Split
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
        resultBytes={runner.result?.zipBytes}
        resultFilename={
          loaded
            ? `${stripPdfExt(loaded.file.name)}-split-docs.zip`
            : 'split-docs.zip'
        }
        resultMimeType="application/zip"
        resultTitle={
          runner.result
            ? `Split into ${runner.result.files.length} document(s) (separators at pages: ${
                runner.result.separators.length
                  ? runner.result.separators.join(', ')
                  : 'none'
              })`
            : undefined
        }
      />
    </div>
  );
}
