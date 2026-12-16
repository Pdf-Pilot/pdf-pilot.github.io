import { PDFDict, PDFDocument, PDFName, PDFStream } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes, stripPdfExt } from '../../utils/format';

interface RemoveImgResult {
  bytes: Uint8Array;
  removedCount: number;
}

export default function RemoveImagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('remove-images');
  const runner = useWorkerRunner<RemoveImgResult>();

  const handleRun = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(25, 'Scanning XObject resources...');
      const doc = await PDFDocument.load(loaded.bytes);
      let removedCount = 0;

      for (const page of doc.getPages()) {
        const res = doc.context.lookup(page.node.get(PDFName.of('Resources')));
        if (!(res instanceof PDFDict)) continue;
        const xObj = doc.context.lookup(res.get(PDFName.of('XObject')));
        if (!(xObj instanceof PDFDict)) continue;

        for (const [key, ref] of xObj.entries()) {
          const obj = doc.context.lookup(ref);
          const dict =
            obj instanceof PDFStream
              ? obj.dict
              : obj instanceof PDFDict
                ? obj
                : null;
          if (dict && dict.get(PDFName.of('Subtype'))?.toString() === '/Image') {
            xObj.delete(key);
            removedCount += 1;
          }
        }
      }

      onProgress(70, 'Rebuilding PDF without deleted image streams...');
      const clean = await PDFDocument.create();
      const copied = await clean.copyPages(doc, doc.getPageIndices());
      for (const p of copied) clean.addPage(p);
      const bytes = await clean.save({ useObjectStreams: true });
      return { bytes, removedCount };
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
            {loaded.file.name} ({formatBytes(loaded.file.size)})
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
              Remove All Images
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
          loaded ? `${stripPdfExt(loaded.file.name)}-no-images.pdf` : 'no-images.pdf'
        }
        resultTitle={
          runner.result
            ? `Removed ${runner.result.removedCount} image reference(s)`
            : undefined
        }
      />
    </div>
  );
}
