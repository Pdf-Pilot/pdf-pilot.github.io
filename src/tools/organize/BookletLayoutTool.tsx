import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface BookletResult {
  bytes: ArrayBuffer;
  pageCount: number;
  paddedSlots: number;
}

export default function BookletLayoutTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('booklet-layout');
  const runner = useWorkerRunner<BookletResult>();
  const [paper, setPaper] = useState<'a4' | 'letter'>('a4');

  const handleRun = async () => {
    if (!loaded) return;
    const [sheetWidth, sheetHeight] =
      paper === 'a4' ? [841.89, 595.28] : [792, 612];
    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<BookletResult>(
        'booklet',
        { bytes: bytesCopy, sheetWidth, sheetHeight },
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
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages → padded to{' '}
              {Math.ceil(loaded.pageCount / 4) * 4} booklet slots)
            </p>
            <p className="text-xs text-slate-500">
              Print double-sided (flip on short edge), then fold in half.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={paper}
              onChange={(e) => setPaper(e.target.value as 'a4' | 'letter')}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="a4">A4 Landscape</option>
              <option value="letter">Letter Landscape</option>
            </select>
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
              Build Booklet PDF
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
          loaded ? `${stripPdfExt(loaded.file.name)}-booklet.pdf` : 'booklet.pdf'
        }
        resultTitle={
          runner.result
            ? `Booklet ready (${runner.result.pageCount} imposed sides)`
            : undefined
        }
      />
    </div>
  );
}
