import { PDFDocument, PDFName } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function RemoveAnnotationsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('remove-annotations');
  const runner = useWorkerRunner<Uint8Array>();

  const handleRun = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Removing annotations from pages...');
      const doc = await PDFDocument.load(loaded.bytes);
      for (const page of doc.getPages()) {
        page.node.delete(PDFName.of('Annots'));
      }
      return doc.save({ useObjectStreams: true });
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
              onClick={handleRun}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Remove All Annotations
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
        resultBytes={runner.result}
        resultFilename={
          loaded
            ? `${stripPdfExt(loaded.file.name)}-no-annotations.pdf`
            : 'no-annotations.pdf'
        }
      />
    </div>
  );
}
