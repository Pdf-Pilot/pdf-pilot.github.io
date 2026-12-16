import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { usePdfFile } from '../../hooks/usePdfFile';
import { releaseCanvas } from '../../utils/fileMemory';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../../utils/pdfjs';

export default function PdfViewerTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('pdf-viewer');

  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1.25);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<Array<{ page: number; snippet: string }>>([]);
  const [searching, setSearching] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!loaded) {
      setDoc(null);
      setMatches([]);
      return;
    }
    let active = true;
    let pdfDoc: PDFDocumentProxy | null = null;
    loadPdfJsDocument(loaded.bytes)
      .then((d) => {
        if (!active) {
          void destroyPdfJsDocument(d);
          return;
        }
        pdfDoc = d;
        setDoc(d);
        setPage(1);
      })
      .catch(() => {});

    return () => {
      active = false;
      setDoc(null);
      if (pdfDoc) void destroyPdfJsDocument(pdfDoc);
    };
  }, [loaded]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!doc || !c) return;
    renderPageToCanvas(doc, page, c, scale).catch(() => {});
  }, [doc, page, scale]);

  useEffect(() => {
    return () => releaseCanvas(canvasRef.current);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doc || !query.trim()) {
      setMatches([]);
      return;
    }
    setSearching(true);
    const q = query.trim().toLowerCase();
    const found: Array<{ page: number; snippet: string }> = [];
    try {
      for (let p = 1; p <= doc.numPages; p++) {
        const pg = await doc.getPage(p);
        const content = await pg.getTextContent();
        const text = content.items
          .map((it) => ('str' in it ? it.str : ''))
          .join(' ');
        pg.cleanup();
        const idx = text.toLowerCase().indexOf(q);
        if (idx >= 0) {
          const start = Math.max(0, idx - 35);
          const end = Math.min(text.length, idx + q.length + 55);
          found.push({ page: p, snippet: `…${text.slice(start, end)}…` });
        }
      }
      setMatches(found);
      if (found.length > 0) setPage(found[0].page);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      {!loaded && (
        <FileDropzone
          onFiles={(files) => void loadFile(files[0])}
          disabled={loading}
        />
      )}

      {loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {loadError}
        </div>
      )}

      {loaded && doc && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={doc.numPages}
                value={page}
                onChange={(e) =>
                  setPage(
                    Math.max(1, Math.min(doc.numPages, Number(e.target.value) || 1))
                  )
                }
                className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-center text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
              />
              <span className="text-xs text-slate-500">/ {doc.numPages}</span>
              <button
                type="button"
                disabled={page >= doc.numPages}
                onClick={() => setPage((p) => Math.min(doc.numPages, p + 1))}
                className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSearch} className="flex items-center gap-1.5">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search text in PDF..."
                className="w-48 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Search className="h-3.5 w-3.5" />
                Find
              </button>
            </form>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
                className="rounded-lg border border-slate-200 p-1.5 dark:border-slate-700"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-xs font-semibold">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(3, s + 0.2))}
                className="rounded-lg border border-slate-200 p-1.5 dark:border-slate-700"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={reset}
                className="ml-2 text-xs text-slate-500 hover:text-rose-600"
              >
                Close
              </button>
            </div>
          </div>

          {matches.length > 0 && (
            <div className="flex max-h-36 flex-col gap-1 overflow-auto rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
              <span className="font-semibold text-blue-600">
                {matches.length} matching page(s):
              </span>
              {matches.map((m, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(m.page)}
                  className="rounded px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <strong>Page {m.page}:</strong> {m.snippet}
                </button>
              ))}
            </div>
          )}

          <div className="flex justify-center overflow-auto rounded-2xl border border-slate-200 bg-slate-200/70 p-4 dark:border-slate-800 dark:bg-slate-900">
            <canvas ref={canvasRef} className="max-w-full bg-white shadow-lg" />
          </div>
        </div>
      )}
    </div>
  );
}
