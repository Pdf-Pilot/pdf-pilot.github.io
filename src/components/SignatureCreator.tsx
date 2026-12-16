import { useRef, useState } from 'react';
import { Eraser } from 'lucide-react';

export function SignatureCreator({
  onSelectSignature,
}: {
  onSelectSignature: (dataUrl: string) => void;
}) {
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [typedText, setTypedText] = useState('A. Sharma');
  const [inkColor, setInkColor] = useState('#0f172a');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d')!;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * c.width,
      ((e.clientY - rect.top) / rect.height) * c.height
    );
    drawingRef.current = true;
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const ctx = c.getContext('2d')!;
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * c.width,
      ((e.clientY - rect.top) / rect.height) * c.height
    );
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearPad = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  const useDrawn = () => {
    const c = canvasRef.current;
    if (!c) return;
    onSelectSignature(c.toDataURL('image/png'));
  };

  const useTyped = () => {
    if (!typedText.trim()) return;
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 140;
    const ctx = c.getContext('2d')!;
    ctx.font = 'italic 54px Georgia, "Brush Script MT", cursive, serif';
    ctx.fillStyle = inkColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(typedText, 24, 72);
    onSelectSignature(c.toDataURL('image/png'));
    c.width = 0;
    c.height = 0;
  };

  const handleUpload = async (file: File) => {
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
      c.height = img.naturalHeight || 150;
      c.getContext('2d')!.drawImage(img, 0, 0);
      onSelectSignature(c.toDataURL('image/png'));
      c.width = 0;
      c.height = 0;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 text-xs">
          {(
            [
              ['draw', 'Draw'],
              ['type', 'Type'],
              ['upload', 'Upload Image'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                tab === id
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs">
          <span>Ink:</span>
          <input
            type="color"
            value={inkColor}
            onChange={(e) => setInkColor(e.target.value)}
          />
        </label>
      </div>

      {tab === 'draw' && (
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            width={520}
            height={160}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={endDraw}
            onPointerLeave={endDraw}
            className="w-full max-w-lg touch-none rounded-xl border border-slate-300 bg-white dark:border-slate-700"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={clearPad}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={useDrawn}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Use Drawn Signature
            </button>
          </div>
        </div>
      )}

      {tab === 'type' && (
        <div className="space-y-2">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            className="w-full max-w-md rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-lg italic dark:border-slate-700 dark:bg-slate-950"
          />
          <div>
            <button
              type="button"
              onClick={useTyped}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Use Typed Signature
            </button>
          </div>
        </div>
      )}

      {tab === 'upload' && (
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleUpload(f);
          }}
          className="text-sm"
        />
      )}
    </div>
  );
}
