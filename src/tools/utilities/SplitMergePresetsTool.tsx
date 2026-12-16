import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { useAppStore, type SplitMergePreset } from '../../store/useAppStore';
import { stripPdfExt } from '../../utils/format';
import { parsePageRanges } from '../../utils/pageRange';
import { runPdfLibJob } from '../../workers/workerClient';

export default function SplitMergePresetsTool() {
  const presets = useAppStore((s) => s.presets);
  const addPreset = useAppStore((s) => s.addPreset);
  const removePreset = useAppStore((s) => s.removePreset);

  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('split-merge-presets');
  const runner = useWorkerRunner<{
    bytes?: ArrayBuffer;
    zipBytes?: ArrayBuffer;
    isZip: boolean;
  }>();

  const [name, setName] = useState('');
  const [type, setType] = useState<SplitMergePreset['type']>('extract-ranges');
  const [value, setValue] = useState('1-3');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !value.trim()) return;
    addPreset({ name: name.trim(), type, value: value.trim() });
    setName('');
  };

  const applyPreset = async (preset: SplitMergePreset) => {
    if (!loaded) {
      runner.setError('Load a PDF file first to run a preset.');
      return;
    }
    const baseName = stripPdfExt(loaded.file.name);
    const bytesCopy = loaded.bytes.slice().buffer;

    if (preset.type === 'extract-ranges') {
      let pages: number[];
      try {
        pages = parsePageRanges(preset.value, loaded.pageCount, {
          preserveOrder: true,
        });
      } catch (err) {
        runner.setError((err as Error).message);
        return;
      }
      await runner.run((onProgress) => {
        const h = runPdfLibJob<{ bytes: ArrayBuffer }>(
          'extract-or-reorder',
          { bytes: bytesCopy, pageIndices: pages.map((p) => p - 1) },
          { transfer: [bytesCopy], onProgress }
        );
        return {
          ...h,
          promise: h.promise.then((r) => ({ bytes: r.bytes, isZip: false })),
        };
      });
    } else if (preset.type === 'split-every-n') {
      const step = Math.max(1, parseInt(preset.value, 10) || 1);
      const groups: Array<{ name: string; pages: number[] }> = [];
      for (let i = 0; i < loaded.pageCount; i += step) {
        const g: number[] = [];
        for (let j = i; j < Math.min(loaded.pageCount, i + step); j++) g.push(j);
        groups.push({
          name: `${baseName}_part-${String(groups.length + 1).padStart(2, '0')}.pdf`,
          pages: g,
        });
      }
      await runner.run((onProgress) => {
        const h = runPdfLibJob<{ zipBytes: ArrayBuffer }>(
          'split',
          { bytes: bytesCopy, groups },
          { transfer: [bytesCopy], onProgress }
        );
        return {
          ...h,
          promise: h.promise.then((r) => ({ zipBytes: r.zipBytes, isZip: true })),
        };
      });
    } else {
      const rawGroups = preset.value
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
      const groups: Array<{ name: string; pages: number[] }> = [];
      try {
        rawGroups.forEach((grp, idx) => {
          const parsed = parsePageRanges(grp, loaded.pageCount, {
            preserveOrder: true,
          });
          if (parsed.length) {
            groups.push({
              name: `${baseName}_group-${idx + 1}.pdf`,
              pages: parsed.map((p) => p - 1),
            });
          }
        });
      } catch (err) {
        runner.setError((err as Error).message);
        return;
      }
      await runner.run((onProgress) => {
        const h = runPdfLibJob<{ zipBytes: ArrayBuffer }>(
          'split',
          { bytes: bytesCopy, groups },
          { transfer: [bytesCopy], onProgress }
        );
        return {
          ...h,
          promise: h.promise.then((r) => ({ zipBytes: r.zipBytes, isZip: true })),
        };
      });
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => {
          runner.clearOutput();
          void loadFile(files[0]);
        }}
      />

      {loaded && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="font-semibold">
            Active PDF: {loaded.file.name} ({loaded.pageCount} pages)
          </span>
          <button
            type="button"
            onClick={reset}
            className="text-xs text-slate-500 hover:text-rose-600"
          >
            Change file
          </button>
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Preset name (e.g. Cover + Summary)"
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as any)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="extract-ranges">Extract Ranges (single PDF)</option>
          <option value="split-every-n">Split Every N Pages (ZIP)</option>
          <option value="split-ranges">Split Semicolon Ranges (ZIP)</option>
        </select>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. 1-3, 5 or 2"
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Save Preset
        </button>
      </form>

      <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {presets.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div>
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-slate-500">
                {p.type} · <code className="font-mono">{p.value}</code>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!loaded || runner.progress !== null}
                onClick={() => applyPreset(p)}
                className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                Run Preset
              </button>
              <button
                type="button"
                onClick={() => removePreset(p.id)}
                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={
          runner.result?.isZip ? runner.result.zipBytes : runner.result?.bytes
        }
        resultFilename={runner.result?.isZip ? 'preset-split.zip' : 'preset-output.pdf'}
        resultMimeType={
          runner.result?.isZip ? 'application/zip' : 'application/pdf'
        }
      />
    </div>
  );
}
