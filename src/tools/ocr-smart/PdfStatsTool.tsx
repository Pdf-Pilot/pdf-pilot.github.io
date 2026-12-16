import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { extractDocumentContent } from '../../utils/pdfExtract';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

interface PdfStats {
  pages: number;
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  sentences: number;
  avgWordsPerPage: number;
  readingMinutes: number;
}

export default function PdfStatsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('pdf-stats');
  const runner = useWorkerRunner<PdfStats>();

  const handleAnalyze = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      try {
        const pages = await extractDocumentContent(doc, undefined, onProgress);
        const fullText = pages.map((p) => p.text).join('\n');
        const words = fullText
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;
        const characters = fullText.length;
        const charactersNoSpaces = fullText.replace(/\s+/g, '').length;
        const lines = pages.reduce((acc, p) => acc + p.lines.length, 0);
        const sentences = fullText
          .split(/[.!?।]+/)
          .filter((s) => s.trim().length > 0).length;

        return {
          pages: doc.numPages,
          words,
          characters,
          charactersNoSpaces,
          lines,
          sentences,
          avgWordsPerPage: Math.round(words / Math.max(1, doc.numPages)),
          readingMinutes: Math.max(1, Math.ceil(words / 200)),
        };
      } finally {
        await destroyPdfJsDocument(doc);
      }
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
          <span className="text-sm font-semibold">{loaded.file.name}</span>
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
              onClick={handleAnalyze}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Calculate Word &amp; Page Stats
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
      />

      {runner.result && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Pages', runner.result.pages],
            ['Words', runner.result.words.toLocaleString()],
            ['Characters', runner.result.characters.toLocaleString()],
            ['Chars (no spaces)', runner.result.charactersNoSpaces.toLocaleString()],
            ['Lines', runner.result.lines.toLocaleString()],
            ['Sentences', runner.result.sentences.toLocaleString()],
            ['Avg Words / Page', runner.result.avgWordsPerPage.toLocaleString()],
            ['Est. Reading Time', `${runner.result.readingMinutes} min`],
          ].map(([label, val]) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="text-xs text-slate-500">{label}</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">{val}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
