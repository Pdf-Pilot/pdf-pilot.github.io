import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes, stripPdfExt } from '../../utils/format';
import { runPdfLibJob } from '../../workers/workerClient';

interface OverlayResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function OverlayPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<OverlayResult>();

  const [baseFile, setBaseFile] = useState<File | null>(null);
  const [overlayFile, setOverlayFile] = useState<File | null>(null);
  const [repeatFirst, setRepeatFirst] = useState(true);
  const [opacity, setOpacity] = useState(1);

  const handleRun = async () => {
    if (!baseFile || !overlayFile) return;
    const baseBytes = await baseFile.arrayBuffer();
    const overlayBytes = await overlayFile.arrayBuffer();
    await runner.run((onProgress) =>
      runPdfLibJob<OverlayResult>(
        'overlay',
        { baseBytes, overlayBytes, repeatFirst, opacity },
        { transfer: [baseBytes, overlayBytes], onProgress }
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">1. Base PDF Document</h2>
          <FileDropzone
            label={
              baseFile
                ? `${baseFile.name} (${formatBytes(baseFile.size)})`
                : 'Drop Base PDF'
            }
            selectedFiles={baseFile ? [baseFile] : []}
            onFiles={(files) => {
              setBaseFile(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'overlay-pdf');
              runner.clearOutput();
            }}
          />
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">2. Overlay / Stamp PDF</h2>
          <FileDropzone
            label={
              overlayFile
                ? `${overlayFile.name} (${formatBytes(overlayFile.size)})`
                : 'Drop Overlay PDF'
            }
            selectedFiles={overlayFile ? [overlayFile] : []}
            onFiles={(files) => {
              setOverlayFile(files[0]);
              recordRecentFile(files[0].name, files[0].size, 'overlay-pdf');
              runner.clearOutput();
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={repeatFirst}
              onChange={(e) => setRepeatFirst(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Repeat page 1 of overlay on every base page
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-medium">Opacity ({Math.round(opacity * 100)}%)</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
            />
          </label>
        </div>

        <button
          type="button"
          disabled={!baseFile || !overlayFile || runner.progress !== null}
          onClick={handleRun}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Apply Overlay
        </button>
      </div>

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result?.bytes}
        resultFilename={
          baseFile ? `${stripPdfExt(baseFile.name)}-overlay.pdf` : 'overlay.pdf'
        }
      />
    </div>
  );
}
