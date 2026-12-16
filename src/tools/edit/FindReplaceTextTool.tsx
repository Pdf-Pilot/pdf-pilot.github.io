import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { AlertTriangle } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

interface ReplaceResult {
  bytes: Uint8Array;
  count: number;
}

export default function FindReplaceTextTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('find-replace-text');
  const runner = useWorkerRunner<ReplaceResult>();

  const [findStr, setFindStr] = useState('');
  const [replaceStr, setReplaceStr] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);

  const handleRun = async () => {
    if (!loaded || !findStr) return;

    await runner.runAsync(async (onProgress) => {
      onProgress(20, 'Searching text positions...');
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      let count = 0;

      try {
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          const page = await pdfjsDoc.getPage(p);
          const textContent = await page.getTextContent();
          const pdfPage = doc.getPage(p - 1);

          for (const item of textContent.items) {
            if (!('str' in item) || !item.str) continue;
            const hay = caseSensitive ? item.str : item.str.toLowerCase();
            const needle = caseSensitive ? findStr : findStr.toLowerCase();
            if (!hay.includes(needle)) continue;

            const updated = caseSensitive
              ? item.str.split(findStr).join(replaceStr)
              : item.str.replace(
                  new RegExp(
                    findStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                    'gi'
                  ),
                  replaceStr
                );

            const tr = item.transform;
            const fontSize = Math.max(7, Math.hypot(tr[0], tr[1]));
            const x = tr[4];
            const y = tr[5];
            const w = Math.max(20, item.width || item.str.length * fontSize * 0.55);

            pdfPage.drawRectangle({
              x: x - 1,
              y: y - fontSize * 0.25,
              width: w + 4,
              height: fontSize * 1.25,
              color: rgb(1, 1, 1),
            });
            pdfPage.drawText(updated.replace(/[^\x20-\xFF]/g, '?'), {
              x,
              y,
              size: fontSize,
              font,
              color: rgb(0.08, 0.08, 0.1),
            });
            count += 1;
          }
          page.cleanup();
        }
      } finally {
        await destroyPdfJsDocument(pdfjsDoc);
      }

      if (count === 0) {
        throw new Error(`No occurrences of "${findStr}" were found in selectable text.`);
      }

      const bytes = await doc.save({ useObjectStreams: true });
      return { bytes, count };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Best-effort limitations:</strong> PDF files position glyphs by coordinates rather than flowing paragraphs, and often embed subsetted fonts. Replacements cover the matched text box with white and draw Helvetica text; if the replacement is significantly longer than the original text, neighboring words will not reflow.
        </p>
      </div>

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

          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <label className="space-y-1">
              <span className="font-medium">Find</span>
              <input
                value={findStr}
                onChange={(e) => setFindStr(e.target.value)}
                placeholder="Text to find"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium">Replace with</span>
              <input
                value={replaceStr}
                onChange={(e) => setReplaceStr(e.target.value)}
                placeholder="Replacement text"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Case sensitive
          </label>

          <button
            type="button"
            disabled={!findStr || runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Find &amp; Replace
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
          loaded ? `${stripPdfExt(loaded.file.name)}-replaced.pdf` : 'replaced.pdf'
        }
        resultTitle={
          runner.result
            ? `Replaced ${runner.result.count} text item(s)`
            : undefined
        }
      />
    </div>
  );
}
