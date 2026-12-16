import { useEffect, useState } from 'react';
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRef,
  PDFString,
} from '@cantoo/pdf-lib';
import { Plus, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

export interface BookmarkEntry {
  id: string;
  title: string;
  page: number; // 1-based
}

export function writePdfOutlines(
  doc: PDFDocument,
  bookmarks: BookmarkEntry[]
): void {
  if (bookmarks.length === 0) {
    doc.catalog.delete(PDFName.of('Outlines'));
    return;
  }

  const pages = doc.getPages();
  const outlinesDict = doc.context.obj({
    Type: PDFName.of('Outlines'),
    Count: PDFNumber.of(bookmarks.length),
  });
  const outlinesRef = doc.context.register(outlinesDict);

  const itemRefs: PDFRef[] = [];
  const itemDicts: PDFDict[] = [];

  for (const bm of bookmarks) {
    const pageIdx = Math.max(0, Math.min(pages.length - 1, bm.page - 1));
    const pageRef = pages[pageIdx].ref;
    const dest = doc.context.obj([pageRef, PDFName.of('Fit')]) as PDFArray;
    const dict = doc.context.obj({
      Title: PDFString.of(bm.title.replace(/[^\x20-\xFF]/g, '?') || 'Section'),
      Parent: outlinesRef,
      Dest: dest,
    });
    const ref = doc.context.register(dict);
    itemRefs.push(ref);
    itemDicts.push(dict);
  }

  for (let i = 0; i < itemDicts.length; i++) {
    if (i > 0) itemDicts[i].set(PDFName.of('Prev'), itemRefs[i - 1]);
    if (i + 1 < itemDicts.length) {
      itemDicts[i].set(PDFName.of('Next'), itemRefs[i + 1]);
    }
  }

  outlinesDict.set(PDFName.of('First'), itemRefs[0]);
  outlinesDict.set(PDFName.of('Last'), itemRefs[itemRefs.length - 1]);
  doc.catalog.set(PDFName.of('Outlines'), outlinesRef);
}

export default function BookmarksEditorTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('bookmarks-editor');
  const runner = useWorkerRunner<Uint8Array>();
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);

  useEffect(() => {
    if (!loaded) {
      setBookmarks([]);
      return;
    }
    let active = true;
    loadPdfJsDocument(loaded.bytes)
      .then(async (doc) => {
        try {
          const outline = await doc.getOutline();
          const parsed: BookmarkEntry[] = [];
          const walk = async (items: any[]) => {
            for (const it of items) {
              let page = 1;
              try {
                let dest = it.dest;
                if (typeof dest === 'string') dest = await doc.getDestination(dest);
                if (Array.isArray(dest) && dest[0]) {
                  page = (await doc.getPageIndex(dest[0])) + 1;
                }
              } catch {
                // default page 1
              }
              parsed.push({
                id: `bm-${parsed.length}-${Date.now()}`,
                title: it.title || 'Untitled',
                page,
              });
              if (it.items?.length) await walk(it.items);
            }
          };
          if (outline) await walk(outline);
          if (active) setBookmarks(parsed);
        } finally {
          await destroyPdfJsDocument(doc);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loaded]);

  const handleSave = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Writing PDF bookmarks...');
      const doc = await PDFDocument.load(loaded.bytes);
      writePdfOutlines(doc, bookmarks);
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
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              {loaded.file.name} ({loaded.pageCount} pages)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setBookmarks((prev) => [
                    ...prev,
                    {
                      id: `bm-${Date.now()}`,
                      title: `Section ${prev.length + 1}`,
                      page: 1,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Bookmark
              </button>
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
          </div>

          {bookmarks.length === 0 ? (
            <p className="text-xs text-slate-500">
              No bookmarks currently in this PDF. Click &ldquo;Add Bookmark&rdquo; to create one.
            </p>
          ) : (
            <div className="space-y-2">
              {bookmarks.map((bm, idx) => (
                <div key={bm.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={bm.title}
                    onChange={(e) =>
                      setBookmarks((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, title: e.target.value } : x
                        )
                      )
                    }
                    className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                  <label className="flex items-center gap-1 text-xs">
                    <span>Page</span>
                    <input
                      type="number"
                      min={1}
                      max={loaded.pageCount}
                      value={bm.page}
                      onChange={(e) =>
                        setBookmarks((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, page: Math.max(1, Number(e.target.value) || 1) }
                              : x
                          )
                        )
                      }
                      className="w-16 rounded-xl border border-slate-300 bg-slate-50 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setBookmarks((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleSave}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Save Bookmarks to PDF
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
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-bookmarks.pdf` : 'bookmarks.pdf'
        }
      />
    </div>
  );
}
