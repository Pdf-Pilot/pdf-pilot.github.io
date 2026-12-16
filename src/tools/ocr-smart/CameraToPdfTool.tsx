import { useEffect, useRef, useState } from 'react';
import { PDFDocument, PageSizes } from '@cantoo/pdf-lib';
import { Camera, Trash2, VideoOff } from 'lucide-react';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';

export default function CameraToPdfTool() {
  const runner = useWorkerRunner<Uint8Array>();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [streaming, setStreaming] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [captures, setCaptures] = useState<string[]>([]);
  const [enhanceScan, setEnhanceScan] = useState(true);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStreaming(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCamError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('Camera API (getUserMedia) is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStreaming(true);
    } catch (err) {
      setCamError(
        err instanceof Error ? err.message : 'Unable to access device camera.'
      );
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0);

    if (enhanceScan) {
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const boosted = Math.max(0, Math.min(255, (lum - 128) * 1.45 + 145));
        d[i] = boosted;
        d[i + 1] = boosted;
        d[i + 2] = boosted;
      }
      ctx.putImageData(img, 0, 0);
    }

    setCaptures((prev) => [...prev, canvas.toDataURL('image/jpeg', 0.9)]);
    canvas.width = 0;
    canvas.height = 0;
    runner.clearOutput();
  };

  const buildPdf = async () => {
    if (captures.length === 0) return;
    await runner.runAsync(async (onProgress) => {
      const doc = await PDFDocument.create();
      for (let i = 0; i < captures.length; i++) {
        onProgress(
          Math.round((i / captures.length) * 90),
          `Adding scan ${i + 1}/${captures.length}...`
        );
        const res = await fetch(captures[i]);
        const bytes = new Uint8Array(await res.arrayBuffer());
        const emb = await doc.embedJpg(bytes);
        const [pw, ph] = PageSizes.A4;
        const page = doc.addPage([pw, ph]);
        const dims = emb.scaleToFit(pw - 32, ph - 32);
        page.drawImage(emb, {
          x: (pw - dims.width) / 2,
          y: (ph - dims.height) / 2,
          width: dims.width,
          height: dims.height,
        });
      }
      return doc.save({ useObjectStreams: true });
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {!streaming ? (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Camera className="h-4 w-4" />
                Start Camera
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={captureFrame}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Camera className="h-4 w-4" />
                  Capture Page
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
                >
                  <VideoOff className="h-4 w-4" />
                  Stop Camera
                </button>
              </>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={enhanceScan}
              onChange={(e) => setEnhanceScan(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            High-contrast document scan filter
          </label>
        </div>

        {camError && (
          <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            {camError}
          </p>
        )}

        <video
          ref={videoRef}
          playsInline
          muted
          className={`mx-auto max-h-96 w-full max-w-xl rounded-xl bg-black object-contain ${
            streaming ? 'block' : 'hidden'
          }`}
        />

        {captures.length > 0 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {captures.map((url, idx) => (
                <div
                  key={idx}
                  className="relative rounded-xl border border-slate-200 p-1.5 dark:border-slate-700"
                >
                  <img
                    src={url}
                    alt={`Scan ${idx + 1}`}
                    className="h-36 w-full rounded object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setCaptures((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-2 top-2 rounded-full bg-rose-600 p-1 text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={buildPdf}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Export {captures.length} Scan(s) to PDF
            </button>
          </div>
        )}
      </div>

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename="camera-scan.pdf"
      />
    </div>
  );
}
