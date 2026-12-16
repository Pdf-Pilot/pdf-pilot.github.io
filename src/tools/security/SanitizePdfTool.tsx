import { useState } from 'react';
import { PDFDict, PDFDocument, PDFName } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

interface SanitizeResult {
  bytes: Uint8Array;
  removed: string[];
}

export default function SanitizePdfTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('sanitize-pdf');
  const runner = useWorkerRunner<SanitizeResult>();

  const [stripMetadata, setStripMetadata] = useState(true);
  const [stripJs, setStripJs] = useState(true);
  const [stripAttachments, setStripAttachments] = useState(true);

  const handleSanitize = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(30, 'Scrubbing hidden PDF structures...');
      const doc = await PDFDocument.load(loaded.bytes);
      const removed: string[] = [];

      if (stripMetadata) {
        doc.setTitle('');
        doc.setAuthor('');
        doc.setSubject('');
        doc.setKeywords([]);
        doc.setCreator('');
        doc.setProducer('');
        doc.catalog.delete(PDFName.of('Metadata'));
        removed.push('Metadata & XMP');
      }

      if (stripJs) {
        if (doc.catalog.get(PDFName.of('OpenAction'))) {
          doc.catalog.delete(PDFName.of('OpenAction'));
          removed.push('OpenAction');
        }
        if (doc.catalog.get(PDFName.of('AA'))) {
          doc.catalog.delete(PDFName.of('AA'));
          removed.push('Document Additional Actions');
        }
        const names = doc.context.lookup(doc.catalog.get(PDFName.of('Names')));
        if (names instanceof PDFDict && names.get(PDFName.of('JavaScript'))) {
          names.delete(PDFName.of('JavaScript'));
          removed.push('JavaScript NameTree');
        }
        for (const p of doc.getPages()) {
          if (p.node.get(PDFName.of('AA'))) p.node.delete(PDFName.of('AA'));
        }
      }

      if (stripAttachments) {
        const names = doc.context.lookup(doc.catalog.get(PDFName.of('Names')));
        if (names instanceof PDFDict && names.get(PDFName.of('EmbeddedFiles'))) {
          names.delete(PDFName.of('EmbeddedFiles'));
          removed.push('EmbeddedFiles');
        }
      }

      // Rebuild via clean copy to drop unreferenced objects
      onProgress(70, 'Rebuilding clean PDF...');
      const cleanDoc = await PDFDocument.create();
      const copied = await cleanDoc.copyPages(doc, doc.getPageIndices());
      for (const page of copied) cleanDoc.addPage(page);
      const bytes = await cleanDoc.save({ useObjectStreams: true });
      return { bytes, removed };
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
            <span className="text-sm font-semibold">{loaded.file.name}</span>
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
                type="checkbox"
                checked={stripMetadata}
                onChange={(e) => setStripMetadata(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Remove document metadata (Title, Author, XMP)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={stripJs}
                onChange={(e) => setStripJs(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Remove JavaScript, OpenAction &amp; trigger actions
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={stripAttachments}
                onChange={(e) => setStripAttachments(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Remove embedded attachments &amp; unreferenced hidden objects
            </label>
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleSanitize}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Sanitize PDF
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
        resultBytes={runner.result?.bytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-sanitized.pdf` : 'sanitized.pdf'
        }
        resultTitle="Sanitized PDF ready"
      />
    </div>
  );
}
