import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';

interface PageComparison {
  page: number;
  diffPercent: number;
  diffImageUrl: string;
  addedLines: string[];
  removedLines: string[];
}

export default function ComparePdfsTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<PageComparison[]>();

  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);

  const handleCompare = async () => {
    if (!fileA || !fileB) return;
    await runner.runAsync(async (onProgress) => {
      const [bufA, bufB] = await Promise.all([
        fileA.arrayBuffer(),
        fileB.arrayBuffer(),
      ]);
      const docA = await loadPdfJsDocument(bufA);
      const docB = await loadPdfJsDocument(bufB);

      const cA = document.createElement('canvas');
      const cB = document.createElement('canvas');
      const cDiff = document.createElement('canvas');
      const results: PageComparison[] = [];

      try {
        const maxPages = Math.max(docA.numPages, docB.numPages);
        const limit = Math.min(maxPages, 40);

        for (let p = 1; p <= limit; p++) {
          onProgress(
            Math.round(((p - 1) / limit) * 90),
            `Comparing page ${p} of ${limit}...`
          );

          let textA: string[] = [];
          let textB: string[] = [];

          if (p <= docA.numPages) {
            await renderPageToCanvas(docA, p, cA, 1);
            const pgA = await docA.getPage(p);
            const tcA = await pgA.getTextContent();
            textA = tcA.items
              .map((it) => ('str' in it ? it.str.trim() : ''))
              .filter(Boolean);
            pgA.cleanup();
          } else {
            cA.width = 400;
            cA.height = 560;
            cA.getContext('2d')!.fillStyle = '#fff';
            cA.getContext('2d')!.fillRect(0, 0, 400, 560);
          }

          if (p <= docB.numPages) {
            await renderPageToCanvas(docB, p, cB, 1);
            const pgB = await docB.getPage(p);
            const tcB = await pgB.getTextContent();
            textB = tcB.items
              .map((it) => ('str' in it ? it.str.trim() : ''))
              .filter(Boolean);
            pgB.cleanup();
          } else {
            cB.width = 400;
            cB.height = 560;
            cB.getContext('2d')!.fillStyle = '#fff';
            cB.getContext('2d')!.fillRect(0, 0, 400, 560);
          }

          const w = Math.max(cA.width, cB.width);
          const h = Math.max(cA.height, cB.height);
          cDiff.width = w;
          cDiff.height = h;
          const ctxD = cDiff.getContext('2d')!;
          ctxD.fillStyle = '#ffffff';
          ctxD.fillRect(0, 0, w, h);

          const tmpA = cA.getContext('2d')!.getImageData(0, 0, cA.width, cA.height);
          const tmpB = cB.getContext('2d')!.getImageData(0, 0, cB.width, cB.height);
          const out = ctxD.createImageData(w, h);
          let diffPixels = 0;

          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const oi = (y * w + x) * 4;
              const hasA = x < cA.width && y < cA.height;
              const hasB = x < cB.width && y < cB.height;
              const ai = (y * cA.width + x) * 4;
              const bi = (y * cB.width + x) * 4;

              const rA = hasA ? tmpA.data[ai] : 255;
              const gA = hasA ? tmpA.data[ai + 1] : 255;
              const bA = hasA ? tmpA.data[ai + 2] : 255;
              const rB = hasB ? tmpB.data[bi] : 255;
              const gB = hasB ? tmpB.data[bi + 1] : 255;
              const bB = hasB ? tmpB.data[bi + 2] : 255;

              const delta =
                Math.abs(rA - rB) + Math.abs(gA - gB) + Math.abs(bA - bB);
              if (delta > 35) {
                diffPixels += 1;
                out.data[oi] = 239;
                out.data[oi + 1] = 68;
                out.data[oi + 2] = 68;
                out.data[oi + 3] = 255;
              } else {
                out.data[oi] = Math.round((rA + 255) / 2);
                out.data[oi + 1] = Math.round((gA + 255) / 2);
                out.data[oi + 2] = Math.round((bA + 255) / 2);
                out.data[oi + 3] = 255;
              }
            }
          }
          ctxD.putImageData(out, 0, 0);

          const setA = new Set(textA);
          const setB = new Set(textB);
          const addedLines = textB.filter((line) => !setA.has(line)).slice(0, 25);
          const removedLines = textA.filter((line) => !setB.has(line)).slice(0, 25);

          results.push({
            page: p,
            diffPercent:
              Math.round((diffPixels / Math.max(1, w * h)) * 10000) / 100,
            diffImageUrl: cDiff.toDataURL('image/png'),
            addedLines,
            removedLines,
          });
        }
      } finally {
        cA.width = 0;
        cA.height = 0;
        cB.width = 0;
        cB.height = 0;
        cDiff.width = 0;
        cDiff.height = 0;
        await destroyPdfJsDocument(docA);
        await destroyPdfJsDocument(docB);
      }

      return results;
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">Original PDF (A)</h2>
          <FileDropzone
            label={fileA ? fileA.name : 'Drop Original PDF'}
            selectedFiles={fileA ? [fileA] : []}
            onFiles={(files) => {
              setFileA(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'compare-pdfs');
              runner.clearOutput();
            }}
          />
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">Modified PDF (B)</h2>
          <FileDropzone
            label={fileB ? fileB.name : 'Drop Modified PDF'}
            selectedFiles={fileB ? [fileB] : []}
            onFiles={(files) => {
              setFileB(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'compare-pdfs');
              runner.clearOutput();
            }}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={!fileA || !fileB || runner.progress !== null}
        onClick={handleCompare}
        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        Compare PDFs (Visual + Text Diff)
      </button>

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
      />

      {runner.result && (
        <div className="space-y-4">
          {runner.result.map((cmp) => (
            <div
              key={cmp.page}
              className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Page {cmp.page} Visual Diff</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs ${
                      cmp.diffPercent > 0.1
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {cmp.diffPercent}% changed pixels
                  </span>
                </div>
                <img
                  src={cmp.diffImageUrl}
                  alt={`Diff page ${cmp.page}`}
                  className="max-h-96 w-full rounded-xl border border-slate-200 object-contain bg-white dark:border-slate-700"
                />
              </div>

              <div className="space-y-2 text-xs">
                <h3 className="text-sm font-semibold">Text Differences</h3>
                {cmp.addedLines.length === 0 && cmp.removedLines.length === 0 ? (
                  <p className="text-slate-500">No text differences detected on this page.</p>
                ) : (
                  <div className="max-h-80 space-y-2 overflow-auto">
                    {cmp.removedLines.map((l, idx) => (
                      <div
                        key={`r-${idx}`}
                        className="rounded bg-rose-50 px-2.5 py-1 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                      >
                        − {l}
                      </div>
                    ))}
                    {cmp.addedLines.map((l, idx) => (
                      <div
                        key={`a-${idx}`}
                        className="rounded bg-emerald-50 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
                      >
                        + {l}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
