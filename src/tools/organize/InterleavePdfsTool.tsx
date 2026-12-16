import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface InterleaveResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function InterleavePdfsTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<InterleaveResult>();

  const [oddFile, setOddFile] = useState<File | null>(null);
  const [evenFile, setEvenFile] = useState<File | null>(null);
  const [reverseSecond, setReverseSecond] = useState(true);

  const handleRun = async () => {
    if (!oddFile || !evenFile) return;
    const oddBytes = await oddFile.arrayBuffer();
    const evenBytes = await evenFile.arrayBuffer();
    await runner.run((onProgress) =>
      runPdfLibJob<InterleaveResult>(
        'interleave',
        { oddBytes, evenBytes, reverseSecond },
        { transfer: [oddBytes, evenBytes], onProgress }
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">1. Odd Pages PDF (1, 3, 5...)</h2>
          <FileDropzone
            label={oddFile ? `${oddFile.name} (${formatBytes(oddFile.size)})` : 'Drop Odd Pages PDF'}
            selectedFiles={oddFile ? [oddFile] : []}
            onFiles={(files) => {
              setOddFile(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'interleave-pdfs');
              runner.clearOutput();
            }}
          />
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">2. Even Pages PDF (2, 4, 6...)</h2>
          <FileDropzone
            label={evenFile ? `${evenFile.name} (${formatBytes(evenFile.size)})` : 'Drop Even Pages PDF'}
            selectedFiles={evenFile ? [evenFile] : []}
            onFiles={(files) => {
              setEvenFile(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'interleave-pdfs');
              runner.clearOutput();
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={reverseSecond}
            onChange={(e) => setReverseSecond(e.target.checked)}
            className="h-4 w-4 rounded"
          />
          Reverse second PDF order (standard for single-sided duplex feeders)
        </label>
        <button
          type="button"
          disabled={!oddFile || !evenFile || runner.progress !== null}
          onClick={handleRun}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Interleave PDFs
        </button>
      </div>

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename="interleaved.pdf"
        resultTitle={
          runner.result
            ? `Interleaved PDF ready (${runner.result.pageCount} pages)`
            : undefined
        }
      />
    </div>
  );
}
