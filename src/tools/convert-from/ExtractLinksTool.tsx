import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { escapeCsvCell } from '../../utils/pdfExtract';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

interface ExtractedLink {
  page: number;
  url: string;
  source: 'annotation' | 'text';
}

interface ExtractLinksResult {
  links: ExtractedLink[];
  csvBytes: Uint8Array;
}

export default function ExtractLinksTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('extract-links');
  const runner = useWorkerRunner<ExtractLinksResult>();

  const handleExtract = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      const links: ExtractedLink[] = [];
      const seen = new Set<string>();
      const urlRegex = /https?:\/\/[^\s<>"')]+/gi;

      try {
        for (let p = 1; p <= doc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / doc.numPages) * 90),
            `Scanning page ${p}/${doc.numPages}...`
          );
          const page = await doc.getPage(p);
          const annots = await page.getAnnotations();
          for (const a of annots) {
            if (a.url && !seen.has(`${p}:ann:${a.url}`)) {
              seen.add(`${p}:ann:${a.url}`);
              links.push({ page: p, url: a.url, source: 'annotation' });
            }
          }
          const text = await page.getTextContent();
          const joined = text.items
            .map((it) => ('str' in it ? it.str : ''))
            .join(' ');
          for (const m of joined.matchAll(urlRegex)) {
            if (!seen.has(`${p}:txt:${m[0]}`)) {
              seen.add(`${p}:txt:${m[0]}`);
              links.push({ page: p, url: m[0], source: 'text' });
            }
          }
          page.cleanup();
        }
      } finally {
        await destroyPdfJsDocument(doc);
      }

      const csv = [
        'Page,Source,URL',
        ...links.map(
          (l) => `${l.page},${l.source},${escapeCsvCell(l.url)}`
        ),
      ].join('\n');

      return { links, csvBytes: new TextEncoder().encode(csv) };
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
          <span className="text-sm font-semibold">
            {loaded.file.name} ({loaded.pageCount} pages)
          </span>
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
              onClick={handleExtract}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Extract All Links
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
        resultBytes={runner.result?.csvBytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-links.csv` : 'links.csv'
        }
        resultMimeType="text/csv;charset=utf-8"
        resultTitle={
          runner.result
            ? `Found ${runner.result.links.length} link(s)`
            : undefined
        }
      />

      {runner.result && runner.result.links.length > 0 && (
        <div className="max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-2.5">Page</th>
                <th className="px-4 py-2.5">Source</th>
                <th className="px-4 py-2.5">URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {runner.result.links.map((l, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 tabular-nums">{l.page}</td>
                  <td className="px-4 py-2">{l.source}</td>
                  <td className="px-4 py-2 break-all text-blue-600 dark:text-blue-400">
                    {l.url}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
