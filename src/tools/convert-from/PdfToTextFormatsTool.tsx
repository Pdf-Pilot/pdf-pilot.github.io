import { useState } from 'react';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { Copy, Check } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import {
  buildEpubArchive,
  escapeCsvCell,
  escapeXml,
  extractCsvRowsFromPage,
  extractDocumentContent,
} from '../../utils/pdfExtract';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

export type TextConvertFormat =
  | 'text'
  | 'html'
  | 'markdown'
  | 'docx'
  | 'csv'
  | 'json'
  | 'epub';

interface ConvertTextResult {
  bytes: Uint8Array;
  filename: string;
  mimeType: string;
  previewText?: string;
}

export function PdfToTextFormatsTool({
  toolId,
  format,
}: {
  toolId: string;
  format: TextConvertFormat;
}) {
  const { loaded, loading, loadError, loadFile, reset } = usePdfFile(toolId);
  const runner = useWorkerRunner<ConvertTextResult>();
  const [copied, setCopied] = useState(false);

  const handleConvert = async () => {
    if (!loaded) return;

    await runner.runAsync(async (onProgress) => {
      const doc = await loadPdfJsDocument(loaded.bytes);
      const base = stripPdfExt(loaded.file.name);
      try {
        const pages = await extractDocumentContent(doc, undefined, onProgress);
        const allSizes = pages.flatMap((p) => p.lines.map((l) => l.fontSize));
        const sortedSizes = [...allSizes].sort((a, b) => a - b);
        const medianSize =
          sortedSizes[Math.floor(sortedSizes.length / 2)] || 12;

        if (format === 'text') {
          const text = pages
            .map((p) => `--- Page ${p.pageNumber} ---\n${p.text}`)
            .join('\n\n');
          return {
            bytes: new TextEncoder().encode(text),
            filename: `${base}.txt`,
            mimeType: 'text/plain;charset=utf-8',
            previewText: text,
          };
        }

        if (format === 'markdown') {
          const md = pages
            .map((p) => {
              const body = p.lines
                .map((l) => {
                  if (l.fontSize >= medianSize * 1.45) return `# ${l.text}`;
                  if (l.fontSize >= medianSize * 1.2) return `## ${l.text}`;
                  if (/^[•\-*]\s+/.test(l.text)) return l.text;
                  return l.text;
                })
                .join('\n\n');
              return `<!-- Page ${p.pageNumber} -->\n\n${body}`;
            })
            .join('\n\n---\n\n');
          return {
            bytes: new TextEncoder().encode(md),
            filename: `${base}.md`,
            mimeType: 'text/markdown;charset=utf-8',
            previewText: md,
          };
        }

        if (format === 'html') {
          const sections = pages
            .map((p) => {
              const inner = p.lines
                .map((l) => {
                  const safe = escapeXml(l.text);
                  if (l.fontSize >= medianSize * 1.45) return `<h2>${safe}</h2>`;
                  if (l.fontSize >= medianSize * 1.2) return `<h3>${safe}</h3>`;
                  return `<p>${safe}</p>`;
                })
                .join('\n    ');
              return `  <section data-page="${p.pageNumber}">\n    ${inner}\n  </section>`;
            })
            .join('\n');
          const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(base)}</title>
  <style>body{font-family:system-ui,sans-serif;max-width:820px;margin:2rem auto;padding:0 1rem;line-height:1.6}section{margin-bottom:2rem;padding-bottom:1.5rem;border-bottom:1px solid #e5e7eb}</style>
</head>
<body>
  <h1>${escapeXml(base)}</h1>
${sections}
</body>
</html>`;
          return {
            bytes: new TextEncoder().encode(html),
            filename: `${base}.html`,
            mimeType: 'text/html;charset=utf-8',
            previewText: html,
          };
        }

        if (format === 'csv') {
          const csvLines: string[] = [];
          for (const p of pages) {
            const rows = extractCsvRowsFromPage(p);
            for (const row of rows) {
              csvLines.push(row.map(escapeCsvCell).join(','));
            }
          }
          const csv = csvLines.join('\n');
          return {
            bytes: new TextEncoder().encode(csv),
            filename: `${base}.csv`,
            mimeType: 'text/csv;charset=utf-8',
            previewText: csv,
          };
        }

        if (format === 'json') {
          const meta = await doc.getMetadata().catch(() => null);
          const payload = {
            fileName: loaded.file.name,
            pageCount: doc.numPages,
            metadata: meta?.info ?? {},
            pages: pages.map((p) => ({
              pageNumber: p.pageNumber,
              width: p.width,
              height: p.height,
              text: p.text,
              lines: p.lines.map((l) => ({
                y: Math.round(l.y * 100) / 100,
                fontSize: l.fontSize,
                text: l.text,
              })),
            })),
          };
          const json = JSON.stringify(payload, null, 2);
          return {
            bytes: new TextEncoder().encode(json),
            filename: `${base}.json`,
            mimeType: 'application/json;charset=utf-8',
            previewText: json,
          };
        }

        if (format === 'docx') {
          const children: Paragraph[] = [];
          for (const p of pages) {
            children.push(
              new Paragraph({
                text: `Page ${p.pageNumber}`,
                heading: HeadingLevel.HEADING_2,
              })
            );
            for (const l of p.lines) {
              children.push(
                new Paragraph({
                  heading:
                    l.fontSize >= medianSize * 1.4
                      ? HeadingLevel.HEADING_1
                      : undefined,
                  children: [new TextRun(l.text)],
                })
              );
            }
          }
          const docxDoc = new Document({
            sections: [{ children }],
          });
          const blob = await Packer.toBlob(docxDoc);
          const bytes = new Uint8Array(await blob.arrayBuffer());
          return {
            bytes,
            filename: `${base}.docx`,
            mimeType:
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          };
        }

        // epub
        const chapters = pages.map((p) => ({
          title: `Page ${p.pageNumber}`,
          paragraphs: p.lines.map((l) => l.text),
        }));
        const epubBytes = await buildEpubArchive(base, chapters);
        return {
          bytes: epubBytes,
          filename: `${base}.epub`,
          mimeType: 'application/epub+zip',
        };
      } finally {
        await destroyPdfJsDocument(doc);
      }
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
          <div>
            <p className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages)
            </p>
            {format === 'csv' && (
              <p className="text-xs text-slate-500">
                Detects table columns from text X/Y coordinates (best for digital, non-scanned PDFs).
              </p>
            )}
            {format === 'docx' && (
              <p className="text-xs text-slate-500">
                Creates a basic text-based .docx document preserving paragraphs and headings.
              </p>
            )}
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
              onClick={handleConvert}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Convert to {format.toUpperCase()}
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
        resultFilename={runner.result?.filename}
        resultMimeType={runner.result?.mimeType}
      />

      {runner.result?.previewText && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Preview (first 15,000 chars)
            </span>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(runner.result!.previewText!);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy All
                </>
              )}
            </button>
          </div>
          <pre className="max-h-96 overflow-auto rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {runner.result.previewText.slice(0, 15000)}
          </pre>
        </div>
      )}
    </div>
  );
}
