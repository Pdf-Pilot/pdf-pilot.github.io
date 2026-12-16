import { PDFDocument } from '@cantoo/pdf-lib';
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

function estimateSkewAngleDeg(
  gray: Uint8Array,
  w: number,
  h: number
): number {
  let bestAngle = 0;
  let bestScore = -1;
  const cx = w / 2;
  const cy = h / 2;

  // Horizontal projection profile variance over -10..+10 degrees (0.5 deg step)
  for (let deg = -10; deg <= 10; deg += 0.5) {
    const rad = (deg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const bins = new Int32Array(h);

    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        if (gray[y * w + x] < 180) {
          const ry = Math.round((x - cx) * sinA + (y - cy) * cosA + cy);
          if (ry >= 0 && ry < h) bins[ry] += 1;
        }
      }
    }

    let score = 0;
    for (let i = 0; i < h; i++) {
      score += bins[i] * bins[i];
    }
    if (score > bestScore) {
      bestScore = score;
      bestAngle = deg;
    }
  }
  return bestAngle;
}

interface DeskewResult {
  bytes: Uint8Array;
  angles: number[];
}

export default function DeskewPdfTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('deskew-pdf');
  const runner = useWorkerRunner<DeskewResult>();

  const handleDeskew = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const outDoc = await PDFDocument.create();
      const workCanvas = document.createElement('canvas');
      const rotCanvas = document.createElement('canvas');
      const angles: number[] = [];

      try {
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / pdfjsDoc.numPages) * 90),
            `Deskewing page ${p}/${pdfjsDoc.numPages}...`
          );
          const page = await pdfjsDoc.getPage(p);
          const vp = page.getViewport({ scale: 1 });
          page.cleanup();

          // Fast low-res pass to detect skew angle
          await renderPageToCanvas(pdfjsDoc, p, workCanvas, 0.5);
          const wctx = workCanvas.getContext('2d')!;
          const img = wctx.getImageData(
            0,
            0,
            workCanvas.width,
            workCanvas.height
          ).data;
          const gray = new Uint8Array(workCanvas.width * workCanvas.height);
          for (let i = 0, j = 0; i < img.length; i += 4, j++) {
            gray[j] = Math.round(
              0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2]
            );
          }
          const angle = estimateSkewAngleDeg(
            gray,
            workCanvas.width,
            workCanvas.height
          );
          angles.push(angle);

          // High-DPI pass & rotate if needed
          await renderPageToCanvas(pdfjsDoc, p, workCanvas, 150 / 72);
          rotCanvas.width = workCanvas.width;
          rotCanvas.height = workCanvas.height;
          const rctx = rotCanvas.getContext('2d')!;
          rctx.fillStyle = '#ffffff';
          rctx.fillRect(0, 0, rotCanvas.width, rotCanvas.height);
          rctx.save();
          rctx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
          rctx.rotate((angle * Math.PI) / 180);
          rctx.drawImage(
            workCanvas,
            -workCanvas.width / 2,
            -workCanvas.height / 2
          );
          rctx.restore();

          const blob = await new Promise<Blob>((res, rej) =>
            rotCanvas.toBlob(
              (b) => (b ? res(b) : rej(new Error('JPEG encode failed'))),
              'image/jpeg',
              0.9
            )
          );
          const emb = await outDoc.embedJpg(
            new Uint8Array(await blob.arrayBuffer())
          );
          const outPage = outDoc.addPage([vp.width, vp.height]);
          outPage.drawImage(emb, {
            x: 0,
            y: 0,
            width: vp.width,
            height: vp.height,
          });
        }
      } finally {
        workCanvas.width = 0;
        workCanvas.height = 0;
        rotCanvas.width = 0;
        rotCanvas.height = 0;
        await destroyPdfJsDocument(pdfjsDoc);
      }

      const bytes = await outDoc.save({ useObjectStreams: true });
      return { bytes, angles };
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
          <div>
            <p className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages)
            </p>
            <p className="text-xs text-slate-500">
              Detects tilt angles from -10° to +10° via projection profile analysis.
            </p>
          </div>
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
              onClick={handleDeskew}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Auto-Deskew Pages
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
        resultBytes={runner.result?.bytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-deskewed.pdf` : 'deskewed.pdf'
        }
        resultTitle={
          runner.result
            ? `Deskew complete (detected angles: ${runner.result.angles
                .slice(0, 8)
                .map((a) => `${a}°`)
                .join(', ')})`
            : undefined
        }
      />
    </div>
  );
}
