import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import {
  InteractivePdfCanvas,
  type CanvasOverlayItem,
} from '../../components/InteractivePdfCanvas';
import { SignatureCreator } from '../../components/SignatureCreator';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { applyOverlaysToPdf } from '../../utils/pdfApplyOverlays';

export type OverlayToolMode =
  | 'add-text'
  | 'add-signature'
  | 'add-image'
  | 'add-shapes'
  | 'highlight-text'
  | 'sticky-notes'
  | 'freehand-draw'
  | 'add-stamp'
  | 'edit-hyperlinks'
  | 'create-forms'
  | 'redact-pdf'
  | 'whiteout-pdf';

export function VisualOverlayTool({
  mode,
}: {
  mode: OverlayToolMode;
}) {
  const { loaded, loading, loadError, loadFile, reset } = usePdfFile(mode);
  const runner = useWorkerRunner<Uint8Array>();

  const [items, setItems] = useState<CanvasOverlayItem[]>([]);
  const [textVal, setTextVal] = useState(
    mode === 'add-stamp'
      ? 'APPROVED'
      : mode === 'sticky-notes'
        ? 'Review note here'
        : 'Sample text'
  );
  const [fontSize, setFontSize] = useState(mode === 'add-stamp' ? 20 : 14);
  const [color, setColor] = useState(
    mode === 'highlight-text'
      ? '#fde047'
      : mode === 'add-stamp'
        ? '#dc2626'
        : mode === 'freehand-draw'
          ? '#ef4444'
          : '#0f172a'
  );
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [shapeKind, setShapeKind] = useState<'rect' | 'circle' | 'line' | 'arrow'>('rect');
  const [markupKind, setMarkupKind] = useState<'highlight' | 'underline' | 'strike'>('highlight');
  const [formKind, setFormKind] = useState<'form-text' | 'form-checkbox' | 'form-dropdown'>('form-text');
  const [fieldName, setFieldName] = useState('field_1');
  const [dropdownOpts, setDropdownOpts] = useState('Option A, Option B, Option C');
  const [linkUrl, setLinkUrl] = useState('https://example.com');
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);

  const interactionMode =
    mode === 'freehand-draw'
      ? 'freehand'
      : mode === 'add-text' ||
          mode === 'add-signature' ||
          mode === 'add-image' ||
          mode === 'sticky-notes' ||
          mode === 'add-stamp'
        ? 'click-place'
        : 'drag-box';

  const handleImageUpload = async (file: File) => {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((res, rej) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = url;
      });
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || 400;
      c.height = img.naturalHeight || 300;
      c.getContext('2d')!.drawImage(img, 0, 0);
      setActiveImageUrl(c.toDataURL('image/png'));
      c.width = 0;
      c.height = 0;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const handleSave = async () => {
    if (!loaded || items.length === 0) return;
    await runner.runAsync((onProgress) =>
      applyOverlaysToPdf(loaded.bytes, items, onProgress)
    );
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => {
          setItems([]);
          runner.clearOutput();
          void loadFile(files[0]);
        }}
        disabled={runner.progress !== null}
      />

      {loaded && (
        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold">
                {loaded.file.name} ({loaded.pageCount} pages)
              </span>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setItems([]);
                  runner.clearOutput();
                }}
                className="text-xs text-slate-500 hover:text-rose-600"
              >
                Change file
              </button>
            </div>

            {mode === 'redact-pdf' && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                True Redaction: Drag boxes over sensitive areas. Redacted pages are permanently flattened at 200 DPI with solid black boxes so zero underlying text can be extracted. Unmodified pages remain vector.
              </p>
            )}

            {mode === 'add-signature' && (
              <SignatureCreator onSelectSignature={(url) => setActiveImageUrl(url)} />
            )}

            {mode === 'add-image' && (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <label className="font-medium">Choose Image to Place:</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImageUpload(f);
                  }}
                />
                {activeImageUrl && (
                  <span className="text-xs font-medium text-emerald-600">
                    Image ready — click on the PDF page below to place it.
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm">
              {(mode === 'add-text' || mode === 'sticky-notes' || mode === 'add-stamp') && (
                <>
                  {mode === 'add-stamp' && (
                    <div className="flex flex-wrap gap-1.5">
                      {['APPROVED', 'DRAFT', 'CONFIDENTIAL', 'FINAL', 'URGENT'].map(
                        (preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setTextVal(preset)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                              textVal === preset
                                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {preset}
                          </button>
                        )
                      )}
                    </div>
                  )}
                  <input
                    type="text"
                    value={textVal}
                    onChange={(e) => setTextVal(e.target.value)}
                    placeholder="Enter text..."
                    className="min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  {mode !== 'sticky-notes' && (
                    <label className="flex items-center gap-1.5 text-xs">
                      <span>Size:</span>
                      <input
                        type="number"
                        min={8}
                        max={72}
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value) || 14)}
                        className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
                      />
                    </label>
                  )}
                </>
              )}

              {mode === 'add-shapes' && (
                <select
                  value={shapeKind}
                  onChange={(e) => setShapeKind(e.target.value as any)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="rect">Rectangle</option>
                  <option value="circle">Circle / Ellipse</option>
                  <option value="line">Line</option>
                  <option value="arrow">Arrow</option>
                </select>
              )}

              {mode === 'highlight-text' && (
                <select
                  value={markupKind}
                  onChange={(e) => setMarkupKind(e.target.value as any)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="highlight">Highlight</option>
                  <option value="underline">Underline</option>
                  <option value="strike">Strike-through</option>
                </select>
              )}

              {mode === 'edit-hyperlinks' && (
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="min-w-[240px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              )}

              {mode === 'create-forms' && (
                <>
                  <select
                    value={formKind}
                    onChange={(e) => setFormKind(e.target.value as any)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="form-text">Text Field</option>
                    <option value="form-checkbox">Checkbox</option>
                    <option value="form-dropdown">Dropdown</option>
                  </select>
                  <input
                    type="text"
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    placeholder="Field name"
                    className="w-36 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  {formKind === 'form-dropdown' && (
                    <input
                      type="text"
                      value={dropdownOpts}
                      onChange={(e) => setDropdownOpts(e.target.value)}
                      placeholder="Opt1, Opt2, Opt3"
                      className="min-w-[180px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                    />
                  )}
                </>
              )}

              {(mode === 'add-text' ||
                mode === 'add-shapes' ||
                mode === 'highlight-text' ||
                mode === 'freehand-draw' ||
                mode === 'add-stamp') && (
                <label className="flex items-center gap-1.5 text-xs">
                  <span>Color:</span>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </label>
              )}

              {(mode === 'freehand-draw' || mode === 'add-shapes') && (
                <label className="flex items-center gap-1.5 text-xs">
                  <span>Width:</span>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(Number(e.target.value) || 2)}
                    className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              )}

              <button
                type="button"
                disabled={items.length === 0 || runner.progress !== null}
                onClick={handleSave}
                className="ml-auto rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Apply {items.length} Edit(s) & Save PDF
              </button>
            </div>

            <p className="text-xs text-slate-500">
              {interactionMode === 'click-place'
                ? 'Click anywhere on the page below to place an item. Drag placed items to reposition them.'
                : interactionMode === 'freehand'
                  ? 'Draw directly on the PDF page below with your mouse, stylus, or finger.'
                  : 'Click and drag on the PDF page below to draw a box.'}
            </p>
          </div>

          <InteractivePdfCanvas
            fileBytes={loaded.bytes}
            items={items}
            onItemsChange={(next) => {
              setItems(next);
              runner.clearOutput();
            }}
            interactionMode={interactionMode}
            activeColor={color}
            activeStrokeWidth={strokeWidth}
            onCreateAtPoint={(page, pt) => {
              const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
              if (mode === 'add-signature' || mode === 'add-image') {
                if (!activeImageUrl) {
                  runner.setError(
                    mode === 'add-signature'
                      ? 'Create or upload a signature above first.'
                      : 'Choose an image file above first.'
                  );
                  return null;
                }
                return {
                  id,
                  page,
                  type: 'image',
                  x: Math.max(0, pt.x - 0.12),
                  y: Math.max(0, pt.y - 0.04),
                  w: 0.24,
                  h: 0.09,
                  imageUrl: activeImageUrl,
                };
              }
              if (mode === 'add-stamp') {
                return {
                  id,
                  page,
                  type: 'stamp',
                  x: Math.max(0, pt.x - 0.12),
                  y: Math.max(0, pt.y - 0.04),
                  w: 0.24,
                  h: 0.075,
                  text: textVal || 'APPROVED',
                  color,
                  fontSize,
                };
              }
              if (mode === 'sticky-notes') {
                return {
                  id,
                  page,
                  type: 'note',
                  x: pt.x,
                  y: pt.y,
                  w: 0.18,
                  h: 0.05,
                  text: textVal || 'Note',
                };
              }
              return {
                id,
                page,
                type: 'text',
                x: pt.x,
                y: pt.y,
                w: 0.28,
                h: 0.045,
                text: textVal || 'Text',
                color,
                fontSize,
              };
            }}
            onCreateBox={(page, box) => {
              const id = `box-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
              if (mode === 'add-shapes') {
                return { id, page, type: shapeKind, ...box, color, strokeWidth };
              }
              if (mode === 'highlight-text') {
                return { id, page, type: markupKind, ...box, color, strokeWidth };
              }
              if (mode === 'edit-hyperlinks') {
                return { id, page, type: 'link', ...box, url: linkUrl };
              }
              if (mode === 'redact-pdf') {
                return { id, page, type: 'redact', ...box };
              }
              if (mode === 'whiteout-pdf') {
                return { id, page, type: 'whiteout', ...box };
              }
              if (mode === 'create-forms') {
                const autoName = `${fieldName || 'field'}_${items.length + 1}`;
                return {
                  id,
                  page,
                  type: formKind,
                  ...box,
                  fieldName: autoName,
                  options: dropdownOpts
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                };
              }
              return null;
            }}
          />
        </div>
      )}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-edited.pdf` : 'edited.pdf'
        }
      />
    </div>
  );
}
