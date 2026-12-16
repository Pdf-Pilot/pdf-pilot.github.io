import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { PageSelector } from '../../components/PageSelector';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { formatPageRanges } from '../../utils/pageRange';
import { runPdfLibJob } from '../../workers/workerClient';

const PRESETS: Record<string, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  Legal: [612, 1008],
  A3: [841.89, 1190.55],
  A5: [419.53, 595.28],
};

interface ResizeResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export default function ResizePagesTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('resize-pages');
  const runner = useWorkerRunner<ResizeResult>();

  const [preset, setPreset] = useState<string>('A4');
  const [landscape, setLandscape] = useState(false);
  const [customW, setCustomW] = useState(595);
  const [customH, setCustomH] = useState(842);
  const [mode, setMode] = useState<'fit' | 'stretch' | 'center'>('fit');
  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');

  useEffect(() => {
    if (loaded) {
      const all = Array.from({ length: loaded.pageCount }, (_, i) => i + 1);
      setSelected(all);
      setRangeText(formatPageRanges(all));
    }
  }, [loaded]);

  const handleRun = async () => {
    if (!loaded) return;
    let [w, h] =
      preset === 'Custom' ? [customW, customH] : PRESETS[preset] || PRESETS.A4;
    if (landscape && preset !== 'Custom') [w, h] = [h, w];

    const targets = (
      selected.length > 0
        ? selected
        : Array.from({ length: loaded.pageCount }, (_, i) => i + 1)
    ).map((p) => p - 1);

    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<ResizeResult>(
        'resize',
        { bytes: bytesCopy, width: w, height: h, mode, targetIndices: targets },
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

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Paper Size</span>
              <select
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                {Object.keys(PRESETS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
                <option value="Custom">Custom (pt)</option>
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Scaling Mode</span>
              <select
                value={mode}
                onChange={(e) =>
                  setMode(e.target.value as 'fit' | 'stretch' | 'center')
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="fit">Fit proportionally</option>
                <option value="center">Center without scaling up</option>
                <option value="stretch">Stretch to fill</option>
              </select>
            </label>

            {preset !== 'Custom' && (
              <label className="flex items-center gap-2 pt-6 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={landscape}
                  onChange={(e) => setLandscape(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Landscape orientation
              </label>
            )}
          </div>

          {preset === 'Custom' && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label className="space-y-1">
                <span>Width (pt)</span>
                <input
                  type="number"
                  min={72}
                  value={customW}
                  onChange={(e) => setCustomW(Number(e.target.value) || 595)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="space-y-1">
                <span>Height (pt)</span>
                <input
                  type="number"
                  min={72}
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value) || 842)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          )}

          <PageSelector
            totalPages={loaded.pageCount}
            selectedPages={selected}
            onChange={setSelected}
            rangeInput={rangeText}
            onRangeInputChange={setRangeText}
          />

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Resize Pages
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
          loaded ? `${stripPdfExt(loaded.file.name)}-resized.pdf` : 'resized.pdf'
        }
      />
    </div>
  );
}
