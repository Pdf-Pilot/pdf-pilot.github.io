import { PDFArray, PDFDocument, PDFName, PDFPage, PageSizes, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { extractDocumentContent } from '../../utils/pdfExtract';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

export default function GenerateTocTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('generate-toc');
  const runner = useWorkerRunner<Uint8Array>();

  const handleGenerate = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(20, 'Scanning headings and bookmarks...');
      const pdfjsDoc = await loadPdfJsDocument(loaded.bytes);
      const entries: Array<{ title: string; page: number }> = [];

      try {
        const outline = await pdfjsDoc.getOutline();
        if (outline && outline.length > 0) {
          for (const item of outline) {
            let page = 1;
            try {
              let dest = item.dest;
              if (typeof dest === 'string') dest = await pdfjsDoc.getDestination(dest);
              if (Array.isArray(dest) && dest[0]) {
                page = (await pdfjsDoc.getPageIndex(dest[0])) + 1;
              }
            } catch {
              // fallback
            }
            entries.push({ title: item.title || 'Section', page });
          }
        } else {
          const pages = await extractDocumentContent(pdfjsDoc, undefined, onProgress);
          const allSizes = pages.flatMap((p) => p.lines.map((l) => l.fontSize));
          const sorted = [...allSizes].sort((a, b) => a - b);
          const median = sorted[Math.floor(sorted.length / 2)] || 11;

          for (const p of pages) {
            for (const l of p.lines) {
              if (
                l.fontSize >= median * 1.25 &&
                l.text.length >= 3 &&
                l.text.length <= 90
              ) {
                entries.push({ title: l.text, page: p.pageNumber });
                if (entries.length >= 45) break;
              }
            }
            if (entries.length >= 45) break;
          }
        }
      } finally {
        await destroyPdfJsDocument(pdfjsDoc);
      }

      if (entries.length === 0) {
        entries.push(
          ...Array.from({ length: Math.min(30, loaded.pageCount) }, (_, i) => ({
            title: `Page ${i + 1}`,
            page: i + 1,
          }))
        );
      }

      onProgress(70, 'Inserting clickable Table of Contents...');
      const doc = await PDFDocument.load(loaded.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);

      const perPage = 30;
      const tocPageCount = Math.ceil(entries.length / perPage);
      const tocPages: PDFPage[] = [];
      for (let t = 0; t < tocPageCount; t++) {
        tocPages.push(doc.insertPage(t, PageSizes.A4));
      }

      const allPages = doc.getPages();

      entries.forEach((entry, idx) => {
        const tocIdx = Math.floor(idx / perPage);
        const row = idx % perPage;
        const tocPage = tocPages[tocIdx];
        const { width, height } = tocPage.getSize();

        if (row === 0 && tocIdx === 0) {
          tocPage.drawText('Table of Contents', {
            x: 48,
            y: height - 60,
            size: 20,
            font: bold,
            color: rgb(0.1, 0.14, 0.22),
          });
        }

        const y = height - 96 - row * 22;
        const shiftedPage = entry.page + tocPageCount;
        const safeTitle = entry.title.replace(/[^\x20-\xFF]/g, '?').slice(0, 72);
        const pageLabel = String(shiftedPage);
        const lw = font.widthOfTextAtSize(pageLabel, 11);

        tocPage.drawText(safeTitle, {
          x: 48,
          y,
          size: 11,
          font,
          color: rgb(0.15, 0.25, 0.55),
        });
        tocPage.drawText(pageLabel, {
          x: width - 48 - lw,
          y,
          size: 11,
          font: bold,
          color: rgb(0.15, 0.25, 0.55),
        });

        // Add internal GoTo link annotation targeting the shifted page
        const targetPage = allPages[Math.min(allPages.length - 1, shiftedPage - 1)];
        const link = doc.context.obj({
          Type: PDFName.of('Annot'),
          Subtype: PDFName.of('Link'),
          Rect: [48, y - 4, width - 48, y + 14],
          Border: [0, 0, 0],
          Dest: [targetPage.ref, PDFName.of('Fit')],
        });
        const ref = doc.context.register(link);
        let annots = doc.context.lookup(tocPage.node.get(PDFName.of('Annots')));
        if (!(annots instanceof PDFArray)) {
          annots = doc.context.obj([]);
          tocPage.node.set(PDFName.of('Annots'), annots);
        }
        (annots as PDFArray).push(ref);
      });

      return doc.save({ useObjectStreams: true });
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
          <span className="text-sm font-semibold">
            {loaded.file.name} ({loaded.pageCount} pages)
          </span>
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
              onClick={handleGenerate}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Generate Clickable TOC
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
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-toc.pdf` : 'with-toc.pdf'
        }
      />
    </div>
  );
}
