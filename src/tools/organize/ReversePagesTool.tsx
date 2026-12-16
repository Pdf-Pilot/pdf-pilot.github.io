import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface ReverseResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function ReversePagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('reverse-pages');
  const runner = useWorkerRunner<ReverseResult>();

  const handleReverse = async () => {
    if (!loaded) return;
    const reversed = Array.from(
      { length: loaded.pageCount },
      (_, i) => loaded.pageCount - 1 - i
    );
    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<ReverseResult>(
        'extract-or-reorder',
        { bytes: bytesCopy, pageIndices: reversed },
        { transfer: [bytesCopy], onProgress }
      )
    );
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
            <p className="font-semibold">{loaded.file.name}</p>
            <p className="text-xs text-slate-500">
              {loaded.pageCount} pages (will be ordered {loaded.pageCount} → 1)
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
              onClick={handleReverse}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Reverse All Pages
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
          loaded ? `${stripPdfExt(loaded.file.name)}-reversed.pdf` : 'reversed.pdf'
        }
      />
    </div>
  );
}
