import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Check } from 'lucide-react';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToDataUrl,
} from '../utils/pdfjs';

export interface ThumbnailGridProps {
  fileBytes: Uint8Array;
  selectedPages?: number[];
  onTogglePage?: (pageNumber: number) => void;
  pageRotations?: Record<number, number>;
  maxRenderPages?: number;
  renderBadge?: (pageNumber: number) => React.ReactNode;
}

function LazyThumb({
  doc,
  pageNumber,
  selected,
  rotation = 0,
  onToggle,
  badge,
}: {
  doc: PDFDocumentProxy;
  pageNumber: number;
  selected?: boolean;
  rotation?: number;
  onToggle?: (p: number) => void;
  badge?: React.ReactNode;
}) {
  const containerRef = useRef<HTMLButtonElement>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    renderPageToDataUrl(doc, pageNumber, { scale: 0.35, quality: 0.72 })
      .then((res) => {
        if (!cancelled) setThumbUrl(res.dataUrl);
      })
      .catch(() => {
        // Ignore cancelled/destroyed document errors
      });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNumber, visible]);

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={() => onToggle?.(pageNumber)}
      className={`group relative flex flex-col items-center rounded-xl border p-2 transition text-left ${
        selected
          ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/30 dark:border-blue-400 dark:bg-blue-950/30'
          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={`Page ${pageNumber}`}
            loading="lazy"
            style={
              rotation ? { transform: `rotate(${rotation}deg)` } : undefined
            }
            className="max-h-full max-w-full object-contain transition-transform"
          />
        ) : (
          <span className="text-xs text-slate-400">Page {pageNumber}</span>
        )}
        {selected && (
          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
            <Check className="h-3.5 w-3.5" />
          </span>
        )}
        {badge && <div className="absolute bottom-1.5 left-1.5">{badge}</div>}
      </div>
      <span className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
        Page {pageNumber}
      </span>
    </button>
  );
}

export function ThumbnailGrid({
  fileBytes,
  selectedPages = [],
  onTogglePage,
  pageRotations,
  maxRenderPages = 200,
  renderBadge,
}: ThumbnailGridProps) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let loadedDoc: PDFDocumentProxy | null = null;
    setError(null);
    loadPdfJsDocument(fileBytes)
      .then((d) => {
        if (!mounted) {
          void destroyPdfJsDocument(d);
          return;
        }
        loadedDoc = d;
        setDoc(d);
        setNumPages(d.numPages);
      })
      .catch((err) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unable to preview PDF.');
        }
      });

    return () => {
      mounted = false;
      setDoc(null);
      if (loadedDoc) {
        void destroyPdfJsDocument(loadedDoc);
      }
    };
  }, [fileBytes]);

  if (error) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
        Preview unavailable: {error}
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="py-6 text-center text-sm text-slate-500">
        Loading page previews...
      </div>
    );
  }

  const selectedSet = new Set(selectedPages);
  const count = Math.min(numPages, maxRenderPages);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: count }, (_, idx) => {
          const p = idx + 1;
          return (
            <LazyThumb
              key={p}
              doc={doc}
              pageNumber={p}
              selected={selectedSet.has(p)}
              rotation={pageRotations?.[p] ?? 0}
              onToggle={onTogglePage}
              badge={renderBadge?.(p)}
            />
          );
        })}
      </div>
      {numPages > maxRenderPages && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Showing first {maxRenderPages} of {numPages} pages to conserve memory.
          Use the page range input above to target any page.
        </p>
      )}
    </div>
  );
}
