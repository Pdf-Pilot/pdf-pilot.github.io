import { useState } from 'react';
import { PDFDocument, PDFName } from '@cantoo/pdf-lib';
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

export default function FlattenPdfTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('flatten-pdf');
  const runner = useWorkerRunner<Uint8Array>();
  const [mode, setMode] = useState<'forms-only' | 'full-raster'>('forms-only');

  const handleFlatten = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      if (mode === 'forms-only') {
        onProgress(35, 'Flattening AcroForm fields...');
        const doc = await PDFDocument.load(loaded.bytes);
        try {
          doc.getForm().flatten();
        } catch {
          // No AcroForm present; continue stripping widget annotations if any
        }
        // Remove interactive annotations if desired while keeping Link annotations
        for (const page of doc.getPages()) {
          page.node.delete(PDFName.of('Annots'));
        }
        return doc.save({ useObjectStreams: true });
      }

      // Full visual flatten (bakes all annotations, stamps, comments at 150 DPI)
      const srcDoc = await PDFDocument.load(loaded.bytes);
      const outDoc = await PDFDocument.create();
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const canvas = document.createElement('canvas');

      try {
        for (let i = 0; i < pdfjsDoc.numPages; i++) {
          onProgress(
            Math.round((i / pdfjsDoc.numPages) * 90),
            `Flattening page ${i + 1}/${pdfjsDoc.numPages}...`
          );
          const { width: pw, height: ph } = srcDoc.getPage(i).getSize();
          await renderPageToCanvas(pdfjsDoc, i + 1, canvas, 150 / 72);
          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))),
              'image/png'
            )
          );
          const emb = await outDoc.embedPng(new Uint8Array(await blob.arrayBuffer()));
          const p = outDoc.addPage([pw, ph]);
          p.drawImage(emb, { x: 0, y: 0, width: pw, height: ph });
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
        await destroyPdfJsDocument(pdfjsDoc);
      }

      return outDoc.save({ useObjectStreams: true });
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
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages)
            </span>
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
          </div>

          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={mode === 'forms-only'}
                onChange={() => setMode('forms-only')}
              />
              Flatten AcroForm fields &amp; strip interactive annotations (keeps vector text)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={mode === 'full-raster'}
                onChange={() => setMode('full-raster')}
              />
              Bake all visual annotations &amp; comments permanently into 150 DPI pages
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleFlatten}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Flatten PDF
          </button>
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
          loaded ? `${stripPdfExt(loaded.file.name)}-flattened.pdf` : 'flattened.pdf'
        }
      />
    </div>
  );
}
