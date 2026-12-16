import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { PageSelector } from '../../components/PageSelector';
import { ThumbnailGrid } from '../../components/ThumbnailGrid';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { formatPageRanges } from '../../utils/pageRange';
import { runPdfLibJob } from '../../workers/workerClient';

interface PageSubsetResult {
  bytes: ArrayBuffer;
  pageCount: number;
}

export function PageSubsetTool({
  mode,
}: {
  mode: 'extract' | 'delete';
}) {
  const toolId = mode === 'extract' ? 'extract-pages' : 'delete-pages';
  const { loaded, loading, loadError, loadFile, reset } = usePdfFile(toolId);
  const runner = useWorkerRunner<PageSubsetResult>();
  const [selected, setSelected] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');

  useEffect(() => {
    if (!loaded) {
      setSelected([]);
      setRangeText('');
    }
  }, [loaded]);

  const togglePage = (p: number) => {
    setSelected((prev) => {
      const next = prev.includes(p)
        ? prev.filter((x) => x !== p)
        : [...prev, p].sort((a, b) => a - b);
      setRangeText(formatPageRanges(next));
      return next;
    });
  };

  const handleRun = async () => {
    if (!loaded) return;
    if (selected.length === 0) {
      runner.setError(
        `Please select at least one page to ${mode === 'extract' ? 'extract' : 'delete'}.`
      );
      return;
    }

    const selectedSet = new Set(selected);
    const keepIndices =
      mode === 'extract'
        ? selected.map((p) => p - 1)
        : Array.from({ length: loaded.pageCount }, (_, i) => i).filter(
            (i) => !selectedSet.has(i + 1)
          );

    if (keepIndices.length === 0) {
      runner.setError('Cannot delete every page from the PDF.');
      return;
    }

    const bytesCopy = loaded.bytes.slice().buffer;
    await runner.run((onProgress) =>
      runPdfLibJob<PageSubsetResult>(
        'extract-or-reorder',
        { bytes: bytesCopy, pageIndices: keepIndices },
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
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {loaded.file.name} ({loaded.pageCount} pages)
            </span>
            <button
              type="button"
              onClick={() => {
                reset();
                runner.clearOutput();
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>

          <PageSelector
            totalPages={loaded.pageCount}
            selectedPages={selected}
            onChange={setSelected}
            rangeInput={rangeText}
            onRangeInputChange={setRangeText}
          />

          <button
            type="button"
            disabled={runner.progress !== null || selected.length === 0}
            onClick={handleRun}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {mode === 'extract'
              ? `Extract ${selected.length} Page(s)`
              : `Delete ${selected.length} Page(s)`}
          </button>

          <ThumbnailGrid
            fileBytes={loaded.bytes}
            selectedPages={selected}
            onTogglePage={togglePage}
          />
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
          loaded
            ? `${stripPdfExt(loaded.file.name)}-${mode === 'extract' ? 'extracted' : 'trimmed'}.pdf`
            : 'output.pdf'
        }
        resultTitle={
          runner.result
            ? `Output PDF ready (${runner.result.pageCount} pages)`
            : undefined
        }
      />
    </div>
  );
}
