import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import type { CanvasOverlayItem } from '../../components/InteractivePdfCanvas';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { applyTrueRedactions } from '../../utils/pdfApplyOverlays';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

const PRESETS: Record<string, { label: string; pattern: string }> = {
  email: {
    label: 'Email addresses',
    pattern: '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}',
  },
  phone: {
    label: 'Phone numbers',
    pattern: '(?:\\+?\\d{1,3}[\\s.-]?)?(?:\\(\\d{2,4}\\)|\\d{2,4})[\\s.-]?\\d{3,4}[\\s.-]?\\d{4}',
  },
  ssn: {
    label: 'US SSN (XXX-XX-XXXX)',
    pattern: '\\b\\d{3}-\\d{2}-\\d{4}\\b',
  },
  card: {
    label: 'Credit card numbers',
    pattern: '\\b(?:\\d{4}[ -]?){3}\\d{4}\\b',
  },
};

interface AutoRedactResult {
  bytes: Uint8Array;
  matchCount: number;
  matches: Array<{ page: number; text: string }>;
}

export default function AutoRedactRegexTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('auto-redact-regex');
  const runner = useWorkerRunner<AutoRedactResult>();

  const [preset, setPreset] = useState('email');
  const [pattern, setPattern] = useState(PRESETS.email.pattern);

  const handleRun = async () => {
    if (!loaded) return;

    await runner.runAsync(async (onProgress) => {
      let regex: RegExp;
      try {
        regex = new RegExp(pattern, 'gi');
      } catch (e) {
        throw new Error(`Invalid regex pattern: ${(e as Error).message}`);
      }

      const doc = await loadPdfJsDocument(loaded.bytes);
      const boxes: CanvasOverlayItem[] = [];
      const matches: Array<{ page: number; text: string }> = [];

      try {
        for (let p = 1; p <= doc.numPages; p++) {
          onProgress(
            Math.round(((p - 1) / doc.numPages) * 45),
            `Scanning page ${p}/${doc.numPages} for pattern matches...`
          );
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale: 1 });
          const textContent = await page.getTextContent();

          for (const item of textContent.items) {
            if (!('str' in item) || !item.str) continue;
            regex.lastIndex = 0;
            let m: RegExpExecArray | null;
            while ((m = regex.exec(item.str)) !== null) {
              const strLen = Math.max(1, item.str.length);
              const startFrac = m.index / strLen;
              const matchFrac = m[0].length / strLen;
              const tr = item.transform;
              const fontH = Math.max(8, Math.hypot(tr[0], tr[1]));
              const itemW = item.width || strLen * fontH * 0.5;
              const xPt = tr[4] + startFrac * itemW;
              const wPt = Math.max(10, matchFrac * itemW);
              const yFromTop = vp.height - tr[5] - fontH * 0.88;

              boxes.push({
                id: `ar-${p}-${boxes.length}`,
                page: p,
                type: 'redact',
                x: Math.max(0, xPt / vp.width),
                y: Math.max(0, yFromTop / vp.height),
                w: Math.min(1, (wPt + 4) / vp.width),
                h: Math.min(1, (fontH * 1.25) / vp.height),
              });
              matches.push({ page: p, text: m[0] });
              if (m[0].length === 0) break;
            }
          }
          page.cleanup();
        }
      } finally {
        await destroyPdfJsDocument(doc);
      }

      if (boxes.length === 0) {
        throw new Error('No matches found for that regular expression.');
      }

      const bytes = await applyTrueRedactions(loaded.bytes, boxes, onProgress);
      return { bytes, matchCount: matches.length, matches };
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
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages)
            </span>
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

          <div className="flex flex-wrap gap-2">
            {Object.entries(PRESETS).map(([key, info]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setPreset(key);
                  setPattern(info.pattern);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  preset === key
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {info.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Regular Expression (case-insensitive)</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <button
            type="button"
            disabled={runner.progress !== null || !pattern.trim()}
            onClick={handleRun}
            className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            Scan &amp; Permanently Redact Matches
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
          loaded ? `${stripPdfExt(loaded.file.name)}-redacted.pdf` : 'redacted.pdf'
        }
        resultTitle={
          runner.result
            ? `Permanently redacted ${runner.result.matchCount} match(es)`
            : undefined
        }
      />
    </div>
  );
}
