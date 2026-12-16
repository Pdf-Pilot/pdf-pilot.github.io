import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { useAppStore } from '../../store/useAppStore';
import { formatBytes } from '../../utils/format';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

interface SizeEntry {
  name: string;
  size: number;
  pages: number;
  bytesPerPage: number;
}

export default function CompareSizesTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const [entries, setEntries] = useState<SizeEntry[]>([]);

  const handleFiles = async (files: File[]) => {
    const added: SizeEntry[] = [];
    for (const f of files) {
      recordRecentFile(f.name, f.size, 'compare-sizes');
      let pages = 0;
      try {
        const doc = await loadPdfJsDocument(await f.arrayBuffer());
        pages = doc.numPages;
        await destroyPdfJsDocument(doc);
      } catch {
        pages = 0;
      }
      added.push({
        name: f.name,
        size: f.size,
        pages,
        bytesPerPage: pages > 0 ? Math.round(f.size / pages) : f.size,
      });
    }
    setEntries((prev) => [...prev, ...added]);
  };

  const maxSize = Math.max(1, ...entries.map((e) => e.size));

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        onFiles={handleFiles}
        label="Drop two or more PDFs to compare sizes & KB/page"
      />

      {entries.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Size Comparison</h2>
            <button
              type="button"
              onClick={() => setEntries([])}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Clear
            </button>
          </div>

          <div className="space-y-3">
            {entries.map((e, i) => (
              <div key={`${e.name}-${i}`} className="space-y-1 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{e.name}</span>
                  <span className="text-xs text-slate-500">
                    {formatBytes(e.size)} · {e.pages} pages ·{' '}
                    {formatBytes(e.bytesPerPage)}/page
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{
                      width: `${Math.max(4, Math.round((e.size / maxSize) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
