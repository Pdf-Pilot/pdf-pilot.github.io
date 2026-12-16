import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from '../utils/pdfjs';
import { releaseCanvas } from '../utils/fileMemory';

export interface NormalizedPoint {
  x: number; // 0..1
  y: number; // 0..1 from top
}

export interface CanvasOverlayItem {
  id: string;
  page: number; // 1-based
  type:
    | 'text'
    | 'image'
    | 'rect'
    | 'circle'
    | 'line'
    | 'arrow'
    | 'highlight'
    | 'underline'
    | 'strike'
    | 'note'
    | 'freehand'
    | 'stamp'
    | 'link'
    | 'redact'
    | 'whiteout'
    | 'form-text'
    | 'form-checkbox'
    | 'form-dropdown';
  x: number; // 0..1 from left
  y: number; // 0..1 from top
  w: number; // 0..1
  h: number; // 0..1
  text?: string;
  color?: string;
  fillColor?: string;
  fontSize?: number;
  opacity?: number;
  strokeWidth?: number;
  imageUrl?: string;
  points?: NormalizedPoint[];
  fieldName?: string;
  options?: string[];
  url?: string;
  rotation?: number;
}

export interface InteractivePdfCanvasProps {
  fileBytes: Uint8Array;
  items: CanvasOverlayItem[];
  onItemsChange: (items: CanvasOverlayItem[]) => void;
  interactionMode: 'click-place' | 'drag-box' | 'freehand' | 'select';
  onCreateAtPoint?: (page: number, pt: NormalizedPoint) => CanvasOverlayItem | null;
  onCreateBox?: (
    page: number,
    box: { x: number; y: number; w: number; h: number }
  ) => CanvasOverlayItem | null;
  activeColor?: string;
  activeStrokeWidth?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

export function InteractivePdfCanvas({
  fileBytes,
  items,
  onItemsChange,
  interactionMode,
  onCreateAtPoint,
  onCreateBox,
  activeColor = '#ef4444',
  activeStrokeWidth = 3,
  currentPage: controlledPage,
  onPageChange,
}: InteractivePdfCanvasProps) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [internalPage, setInternalPage] = useState(1);
  const page = controlledPage ?? internalPage;
  const setPage = (p: number) => {
    setInternalPage(p);
    onPageChange?.(p);
  };

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const [dragStart, setDragStart] = useState<NormalizedPoint | null>(null);
  const [dragEnd, setDragEnd] = useState<NormalizedPoint | null>(null);
  const [freehandPts, setFreehandPts] = useState<NormalizedPoint[]>([]);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [moveOffset, setMoveOffset] = useState<NormalizedPoint>({ x: 0, y: 0 });

  useEffect(() => {
    let active = true;
    let loadedDoc: PDFDocumentProxy | null = null;
    loadPdfJsDocument(fileBytes)
      .then((d) => {
        if (!active) {
          void destroyPdfJsDocument(d);
          return;
        }
        loadedDoc = d;
        setDoc(d);
        setNumPages(d.numPages);
        setInternalPage(1);
      })
      .catch(() => {});

    return () => {
      active = false;
      setDoc(null);
      if (loadedDoc) void destroyPdfJsDocument(loadedDoc);
    };
  }, [fileBytes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!doc || !canvas) return;
    let cancelled = false;
    renderPageToCanvas(doc, page, canvas, 1.35).catch(() => {});
    return () => {
      cancelled = true;
      if (cancelled) {
        // page cleanup happens inside renderPageToCanvas
      }
    };
  }, [doc, page]);

  useEffect(() => {
    return () => {
      releaseCanvas(canvasRef.current);
    };
  }, []);

  const toNorm = (clientX: number, clientY: number): NormalizedPoint => {
    const rect = overlayRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!overlayRef.current) return;
    const target = e.target as HTMLElement;
    const itemId = target.closest('[data-item-id]')?.getAttribute('data-item-id');

    if (itemId) {
      const found = items.find((it) => it.id === itemId);
      if (found) {
        const pt = toNorm(e.clientX, e.clientY);
        setMovingId(itemId);
        setMoveOffset({ x: pt.x - found.x, y: pt.y - found.y });
        return;
      }
    }

    const pt = toNorm(e.clientX, e.clientY);

    if (interactionMode === 'click-place') {
      const created = onCreateAtPoint?.(page, pt);
      if (created) onItemsChange([...items, created]);
      return;
    }

    if (interactionMode === 'drag-box') {
      setDragStart(pt);
      setDragEnd(pt);
      return;
    }

    if (interactionMode === 'freehand') {
      setFreehandPts([pt]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (movingId) {
      const pt = toNorm(e.clientX, e.clientY);
      onItemsChange(
        items.map((it) =>
          it.id === movingId
            ? {
                ...it,
                x: Math.max(0, Math.min(1 - it.w, pt.x - moveOffset.x)),
                y: Math.max(0, Math.min(1 - it.h, pt.y - moveOffset.y)),
              }
            : it
        )
      );
      return;
    }

    if (interactionMode === 'drag-box' && dragStart) {
      setDragEnd(toNorm(e.clientX, e.clientY));
      return;
    }

    if (interactionMode === 'freehand' && freehandPts.length > 0) {
      const pt = toNorm(e.clientX, e.clientY);
      setFreehandPts((prev) => [...prev, pt]);
    }
  };

  const handlePointerUp = () => {
    if (movingId) {
      setMovingId(null);
      return;
    }

    if (interactionMode === 'drag-box' && dragStart && dragEnd) {
      const x = Math.min(dragStart.x, dragEnd.x);
      const y = Math.min(dragStart.y, dragEnd.y);
      const w = Math.abs(dragEnd.x - dragStart.x);
      const h = Math.abs(dragEnd.y - dragStart.y);
      setDragStart(null);
      setDragEnd(null);
      if (w > 0.015 && h > 0.01) {
        const created = onCreateBox?.(page, { x, y, w, h });
        if (created) onItemsChange([...items, created]);
      }
      return;
    }

    if (interactionMode === 'freehand' && freehandPts.length > 1) {
      const item: CanvasOverlayItem = {
        id: `fh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        page,
        type: 'freehand',
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        color: activeColor,
        strokeWidth: activeStrokeWidth,
        points: freehandPts,
      };
      onItemsChange([...items, item]);
      setFreehandPts([]);
    }
  };

  const pageItems = items.filter((it) => it.page === page);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(Math.max(1, page - 1))}
            className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold tabular-nums">
            Page {page} of {numPages || '—'}
          </span>
          <button
            type="button"
            disabled={page >= numPages}
            onClick={() => setPage(Math.min(numPages, page + 1))}
            className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <span className="text-xs text-slate-500">
          {pageItems.length} item(s) on this page · {items.length} total
        </span>
      </div>

      <div className="flex justify-center overflow-auto rounded-2xl border border-slate-200 bg-slate-200/70 p-4 dark:border-slate-800 dark:bg-slate-900">
        <div
          ref={overlayRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative inline-block touch-none select-none shadow-lg"
        >
          <canvas ref={canvasRef} className="block max-w-full bg-white" />

          {/* Freehand strokes SVG layer */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {pageItems
              .filter((it) => it.type === 'freehand' && it.points?.length)
              .map((it) => (
                <polyline
                  key={it.id}
                  fill="none"
                  stroke={it.color || '#ef4444'}
                  strokeWidth={(it.strokeWidth || 3) * 0.16}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={it.points!
                    .map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`)
                    .join(' ')}
                />
              ))}

            {freehandPts.length > 1 && (
              <polyline
                fill="none"
                stroke={activeColor}
                strokeWidth={activeStrokeWidth * 0.16}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={freehandPts
                  .map((p) => `${(p.x * 100).toFixed(2)},${(p.y * 100).toFixed(2)}`)
                  .join(' ')}
              />
            )}

            {pageItems
              .filter((it) => it.type === 'line' || it.type === 'arrow')
              .map((it) => (
                <g key={it.id}>
                  <line
                    x1={it.x * 100}
                    y1={(it.y + it.h) * 100}
                    x2={(it.x + it.w) * 100}
                    y2={it.y * 100}
                    stroke={it.color || '#ef4444'}
                    strokeWidth={0.45}
                  />
                </g>
              ))}
          </svg>

          {/* Box / text / image / stamp / redaction items */}
          {pageItems
            .filter((it) => it.type !== 'freehand')
            .map((it) => (
              <div
                key={it.id}
                data-item-id={it.id}
                style={{
                  left: `${it.x * 100}%`,
                  top: `${it.y * 100}%`,
                  width: `${Math.max(4, it.w * 100)}%`,
                  height: `${Math.max(3, it.h * 100)}%`,
                }}
                className={`group absolute cursor-move ${
                  it.type === 'redact'
                    ? 'bg-black/90 border border-rose-500'
                    : it.type === 'whiteout'
                      ? 'bg-white border border-dashed border-slate-400'
                      : it.type === 'highlight'
                        ? 'bg-yellow-300/45 border border-yellow-500/60'
                        : it.type === 'underline'
                          ? 'border-b-2 border-blue-600'
                          : it.type === 'strike'
                            ? 'flex items-center'
                            : it.type === 'rect'
                              ? 'border-2'
                              : it.type === 'circle'
                                ? 'rounded-full border-2'
                                : it.type === 'link'
                                  ? 'border-2 border-dashed border-blue-500 bg-blue-500/10'
                                  : 'border border-dashed border-blue-400/80'
                }`}
              >
                {it.type === 'strike' && (
                  <div
                    className="w-full border-t-2"
                    style={{ borderColor: it.color || '#ef4444' }}
                  />
                )}
                {(it.type === 'rect' || it.type === 'circle') && (
                  <div
                    className="h-full w-full"
                    style={{
                      borderColor: it.color || '#ef4444',
                      borderRadius: it.type === 'circle' ? '9999px' : undefined,
                    }}
                  />
                )}
                {(it.type === 'text' ||
                  it.type === 'stamp' ||
                  it.type === 'note' ||
                  it.type === 'form-text' ||
                  it.type === 'form-checkbox' ||
                  it.type === 'form-dropdown') && (
                  <div
                    style={{
                      color: it.color || '#111827',
                      fontSize: `${Math.max(10, Math.min(24, (it.fontSize || 14) * 0.85))}px`,
                    }}
                    className={`flex h-full w-full items-center justify-center overflow-hidden px-1 font-semibold leading-tight ${
                      it.type === 'stamp'
                        ? 'border-2 border-current uppercase tracking-wider opacity-85'
                        : it.type === 'note'
                          ? 'rounded bg-amber-200/90 text-xs text-amber-950 shadow-xs'
                          : it.type.startsWith('form-')
                            ? 'bg-blue-50/85 text-xs text-blue-900'
                            : ''
                    }`}
                  >
                    {it.type === 'form-checkbox'
                      ? '☑'
                      : it.text || it.fieldName || 'Item'}
                  </div>
                )}
                {it.type === 'image' && it.imageUrl && (
                  <img
                    src={it.imageUrl}
                    alt="Placed overlay"
                    className="h-full w-full object-contain pointer-events-none"
                  />
                )}
                <button
                  type="button"
                  aria-label="Delete item"
                  onClick={(e) => {
                    e.stopPropagation();
                    onItemsChange(items.filter((x) => x.id !== it.id));
                  }}
                  className="absolute -right-2 -top-2 hidden h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow group-hover:flex"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}

          {/* Live drag-box selection rectangle */}
          {dragStart && dragEnd && (
            <div
              className="pointer-events-none absolute border-2 border-blue-600 bg-blue-500/15"
              style={{
                left: `${Math.min(dragStart.x, dragEnd.x) * 100}%`,
                top: `${Math.min(dragStart.y, dragEnd.y) * 100}%`,
                width: `${Math.abs(dragEnd.x - dragStart.x) * 100}%`,
                height: `${Math.abs(dragEnd.y - dragStart.y) * 100}%`,
              }}
            />
          )}
        </div>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((it, idx) => (
            <span
              key={it.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <span>
                #{idx + 1} p.{it.page} ({it.type})
              </span>
              <button
                type="button"
                onClick={() =>
                  onItemsChange(items.filter((x) => x.id !== it.id))
                }
                className="text-rose-500 hover:text-rose-700"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
