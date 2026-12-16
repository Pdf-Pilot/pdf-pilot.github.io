import { useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import {
  destroyPdfJsDocument,
  getPdfJs,
  loadPdfJsDocument,
} from '../../utils/pdfjs';

interface ExtractImagesResult {
  zipBytes: Uint8Array;
  count: number;
  previews: Array<{ name: string; width: number; height: number; dataUrl: string }>;
}

export default function ExtractImagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('extract-images');
  const runner = useWorkerRunner<ExtractImagesResult>();
  const [info, setInfo] = useState<string | null>(null);

  const handleExtract = async () => {
    if (!loaded) return;
    setInfo(null);

    await runner.runAsync(async (onProgress) => {
      const pdfjs = getPdfJs();
      const doc = await loadPdfJsDocument(loaded.bytes);
      const zip = new JSZip();
      const seenNames = new Set<string>();
      const previews: ExtractImagesResult['previews'] = [];
      let count = 0;

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      const imageObjToPng = async (imgObj: any): Promise<{ bytes: Uint8Array; dataUrl: string; width: number; height: number } | null> => {
        if (!imgObj || !imgObj.width || !imgObj.height) return null;
        canvas.width = imgObj.width;
        canvas.height = imgObj.height;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (imgObj.bitmap) {
          ctx.drawImage(imgObj.bitmap, 0, 0);
        } else if (imgObj.data) {
          const w = imgObj.width;
          const h = imgObj.height;
          const out = ctx.createImageData(w, h);
          const src = imgObj.data as Uint8ClampedArray | Uint8Array;
          const total = w * h;
          if (src.length === total * 4) {
            out.data.set(src);
          } else if (src.length === total * 3) {
            for (let s = 0, d = 0; s < src.length; s += 3, d += 4) {
              out.data[d] = src[s];
              out.data[d + 1] = src[s + 1];
              out.data[d + 2] = src[s + 2];
              out.data[d + 3] = 255;
            }
          } else if (src.length === total) {
            for (let s = 0, d = 0; s < src.length; s++, d += 4) {
              out.data[d] = src[s];
              out.data[d + 1] = src[s];
              out.data[d + 2] = src[s];
              out.data[d + 3] = 255;
            }
          } else {
            return null;
          }
          ctx.putImageData(out, 0, 0);
        } else {
          return null;
        }

        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))),
            'image/png'
          )
        );
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const dataUrl = previews.length < 24 ? canvas.toDataURL('image/png') : '';
        return { bytes, dataUrl, width: imgObj.width, height: imgObj.height };
      };

      try {
        for (let p = 1; p <= doc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / doc.numPages) * 90),
            `Scanning page ${p}/${doc.numPages} for images...`
          );
          const page = await doc.getPage(p);
          // Render lightly once to ensure page.objs populates image objects
          const ops = await page.getOperatorList();
          const { OPS } = pdfjs;
          for (let i = 0; i < ops.fnArray.length; i++) {
            const fn = ops.fnArray[i];
            if (fn === OPS.paintImageXObject || fn === OPS.paintImageMaskXObject) {
              const objId = ops.argsArray[i]?.[0];
              if (!objId || seenNames.has(`${p}:${objId}`)) continue;
              seenNames.add(`${p}:${objId}`);

              const imgObj = await new Promise<any>((resolve) => {
                if (page.objs.has(objId)) {
                  resolve(page.objs.get(objId));
                } else {
                  page.objs.get(objId, (val: any) => resolve(val));
                  setTimeout(() => resolve(null), 500);
                }
              });
              const converted = await imageObjToPng(imgObj);
              if (converted) {
                count += 1;
                const name = `page-${p}_img-${count}.png`;
                zip.file(name, converted.bytes);
                if (previews.length < 24 && converted.dataUrl) {
                  previews.push({
                    name,
                    width: converted.width,
                    height: converted.height,
                    dataUrl: converted.dataUrl,
                  });
                }
              }
            } else if (fn === OPS.paintInlineImageXObject) {
              const imgObj = ops.argsArray[i]?.[0];
              const converted = await imageObjToPng(imgObj);
              if (converted) {
                count += 1;
                const name = `page-${p}_inline-${count}.png`;
                zip.file(name, converted.bytes);
                if (previews.length < 24 && converted.dataUrl) {
                  previews.push({
                    name,
                    width: converted.width,
                    height: converted.height,
                    dataUrl: converted.dataUrl,
                  });
                }
              }
            }
          }
          page.cleanup();
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(doc);
      }

      if (count === 0) {
        setInfo('No embedded raster images were found in this PDF.');
        throw new Error('No embedded raster images found in this PDF.');
      }

      const zipBytes = await zip.generateAsync({ type: 'uint8array' });
      return { zipBytes, count, previews };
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
              Extract Embedded Images
            </button>
          </div>
        </div>
      )}

      {info && <p className="text-sm text-slate-600">{info}</p>}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result?.zipBytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-images.zip` : 'images.zip'
        }
        resultMimeType="application/zip"
        resultTitle={
          runner.result
            ? `Extracted ${runner.result.count} embedded image(s)`
            : undefined
        }
      />

      {runner.result && runner.result.previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {runner.result.previews.map((img) => (
            <div
              key={img.name}
              className="rounded-xl border border-slate-200 bg-white p-2 text-center dark:border-slate-800 dark:bg-slate-900"
            >
              <img
                src={img.dataUrl}
                alt={img.name}
                className="mx-auto h-24 w-full rounded object-contain bg-slate-100 dark:bg-slate-800"
              />
              <p className="mt-1 truncate text-[11px] font-medium">{img.name}</p>
              <p className="text-[10px] text-slate-400">
                {img.width}×{img.height}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
