import { useEffect, useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { ThumbnailGrid } from '../../components/ThumbnailGrid';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { parsePageRanges } from '../../utils/pageRange';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';
import { runPdfLibJob } from '../../workers/workerClient';

type SplitMode = 'ranges' | 'every-n' | 'bookmarks' | 'file-size';

interface SplitResult {
  zipBytes: ArrayBuffer;
  files: Array<{ name: string; pageCount: number; size: number }>;
}

interface OutlineChapter {
  title: string;
  startPage: number; // 0-based
}

export default function SplitTool() {
  const { loaded, loading, loadError, loadFile, reset } = usePdfFile('split');
  const runner = useWorkerRunner<SplitResult>();

  const [mode, setMode] = useState<SplitMode>('every-n');
  const [everyN, setEveryN] = useState(1);
  const [rangesText, setRangesText] = useState('1-3; 4-6');
  const [targetMb, setTargetMb] = useState(5);
  const [chapters, setChapters] = useState<OutlineChapter[]>([]);
  const [loadingChapters, setLoadingChapters] = useState(false);

  useEffect(() => {
    if (!loaded) {
      setChapters([]);
      return;
    }
    let active = true;
    setLoadingChapters(true);
    loadPdfJsDocument(loaded.bytes)
      .then(async (doc) => {
        try {
          const outline = await doc.getOutline();
          const found: OutlineChapter[] = [];
          if (outline && outline.length > 0) {
            for (const item of outline) {
              try {
                let dest = item.dest;
                if (typeof dest === 'string') {
                  dest = await doc.getDestination(dest);
                }
                if (Array.isArray(dest) && dest[0]) {
                  const idx = await doc.getPageIndex(dest[0]);
                  found.push({
                    title: item.title || `Chapter ${found.length + 1}`,
                    startPage: idx,
                  });
                }
              } catch {
                // Skip unresolvable outline destination
              }
            }
          }
          if (active) {
            const unique = found
              .sort((a, b) => a.startPage - b.startPage)
              .filter(
                (item, idx, arr) =>
                  idx === 0 || item.startPage !== arr[idx - 1].startPage
              );
            setChapters(unique);
          }
        } finally {
          await destroyPdfJsDocument(doc);
        }
      })
      .catch(() => {
        if (active) setChapters([]);
      })
      .finally(() => {
        if (active) setLoadingChapters(false);
      });

    return () => {
      active = false;
    };
  }, [loaded]);

  const handleSplit = async () => {
    if (!loaded) return;
    const baseName = stripPdfExt(loaded.file.name);
    const bytesCopy = loaded.bytes.slice().buffer;

    if (mode === 'file-size') {
      const maxBytes = Math.max(0.1, targetMb) * 1024 * 1024;
      await runner.run((onProgress) =>
        runPdfLibJob<SplitResult>(
          'split-by-size',
          { bytes: bytesCopy, maxBytes, baseName },
          { transfer: [bytesCopy], onProgress }
        )
      );
      return;
    }

    const groups: Array<{ name: string; pages: number[] }> = [];
    if (mode === 'every-n') {
      const step = Math.max(1, everyN);
      for (let i = 0; i < loaded.pageCount; i += step) {
        const pages: number[] = [];
        for (let j = i; j < Math.min(loaded.pageCount, i + step); j++) {
          pages.push(j);
        }
        groups.push({
          name: `${baseName}_part-${String(groups.length + 1).padStart(2, '0')}.pdf`,
          pages,
        });
      }
    } else if (mode === 'ranges') {
      const rawGroups = rangesText
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);
      if (rawGroups.length === 0) {
        runner.setError('Enter semicolon-separated page groups (e.g. 1-3; 4-6).');
        return;
      }
      try {
        rawGroups.forEach((grp, idx) => {
          const parsed = parsePageRanges(grp, loaded.pageCount, {
            preserveOrder: true,
          });
          if (parsed.length > 0) {
            groups.push({
              name: `${baseName}_range-${idx + 1}.pdf`,
              pages: parsed.map((p) => p - 1),
            });
          }
        });
      } catch (err) {
        runner.setError((err as Error).message);
        return;
      }
    } else if (mode === 'bookmarks') {
      if (chapters.length === 0) {
        runner.setError('This PDF does not contain top-level bookmarks.');
        return;
      }
      for (let i = 0; i < chapters.length; i++) {
        const start = chapters[i].startPage;
        const end =
          i + 1 < chapters.length
            ? chapters[i + 1].startPage
            : loaded.pageCount;
        const pages: number[] = [];
        for (let p = start; p < end; p++) pages.push(p);
        const safeTitle = chapters[i].title
          .replace(/[<>:"/\\|?*]+/g, '_')
          .slice(0, 48);
        if (pages.length > 0) {
          groups.push({
            name: `${String(i + 1).padStart(2, '0')}_${safeTitle || 'section'}.pdf`,
            pages,
          });
        }
      }
    }

    if (groups.length === 0) {
      runner.setError('No pages matched the split configuration.');
      return;
    }

    await runner.run((onProgress) =>
      runPdfLibJob<SplitResult>(
        'split',
        { bytes: bytesCopy, groups },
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">{loaded.file.name}</h2>
              <p className="text-xs text-slate-500">
                {loaded.pageCount} pages
              </p>
            </div>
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

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['every-n', 'Every N pages'],
                ['ranges', 'Custom ranges'],
                ['bookmarks', 'By bookmarks'],
                ['file-size', 'By file size'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  mode === id
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'every-n' && (
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Pages per split PDF</span>
              <input
                type="number"
                min={1}
                max={loaded.pageCount}
                value={everyN}
                onChange={(e) => setEveryN(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          )}

          {mode === 'ranges' && (
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">
                Page groups separated by semicolons (<code>;</code>)
              </span>
              <input
                type="text"
                value={rangesText}
                onChange={(e) => setRangesText(e.target.value)}
                placeholder="1-3; 4-7; 8-10"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          )}

          {mode === 'bookmarks' && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950">
              {loadingChapters ? (
                'Reading PDF bookmarks...'
              ) : chapters.length === 0 ? (
                <span className="text-amber-700 dark:text-amber-300">
                  No top-level bookmarks detected in this PDF.
                </span>
              ) : (
                <div className="space-y-1">
                  <p className="font-semibold">
                    Detected {chapters.length} bookmark sections:
                  </p>
                  <ul className="max-h-36 list-disc overflow-y-auto pl-5">
                    {chapters.map((c, idx) => (
                      <li key={idx}>
                        {c.title} (starts at page {c.startPage + 1})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {mode === 'file-size' && (
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Max size per output PDF (MB)</span>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={targetMb}
                onChange={(e) =>
                  setTargetMb(Math.max(0.2, Number(e.target.value) || 1))
                }
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          )}

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleSplit}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Split PDF & Package ZIP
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
        resultBytes={runner.result?.zipBytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-split.zip` : 'split.zip'
        }
        resultMimeType="application/zip"
        resultTitle={
          runner.result
            ? `Created ${runner.result.files.length} PDF files`
            : undefined
        }
      />

      {loaded && <ThumbnailGrid fileBytes={loaded.bytes} />}
    </div>
  );
}
