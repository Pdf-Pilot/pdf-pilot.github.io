import { PDFDict, PDFDocument, PDFName } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';
import { escapeCsvCell } from '../../utils/pdfExtract';

export interface FontRecord {
  name: string;
  subtype: string;
  encoding: string;
  embedded: boolean;
  pages: number[];
}

interface FontsResult {
  fonts: FontRecord[];
  csvBytes: Uint8Array;
}

export default function ExtractFontsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('extract-fonts');
  const runner = useWorkerRunner<FontsResult>();

  const handleInspect = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(25, 'Scanning page font dictionaries...');
      const pdfDoc = await PDFDocument.load(loaded.bytes);
      const map = new Map<string, FontRecord>();

      const pages = pdfDoc.getPages();
      for (let i = 0; i < pages.length; i++) {
        const pageNum = i + 1;
        const resources = pdfDoc.context.lookup(
          pages[i].node.get(PDFName.of('Resources'))
        );
        if (!(resources instanceof PDFDict)) continue;
        const fontDict = pdfDoc.context.lookup(
          resources.get(PDFName.of('Font'))
        );
        if (!(fontDict instanceof PDFDict)) continue;

        for (const [, ref] of fontDict.entries()) {
          const fObj = pdfDoc.context.lookup(ref);
          if (!(fObj instanceof PDFDict)) continue;
          const baseName =
            fObj.get(PDFName.of('BaseFont'))?.toString().replace(/^\//, '') ||
            'UnnamedFont';
          const subtype =
            fObj.get(PDFName.of('Subtype'))?.toString().replace(/^\//, '') ||
            'Unknown';
          const encObj = fObj.get(PDFName.of('Encoding'));
          const encoding = encObj ? encObj.toString().replace(/^\//, '') : 'Default';

          const desc = pdfDoc.context.lookup(
            fObj.get(PDFName.of('FontDescriptor'))
          );
          let embedded = false;
          if (desc instanceof PDFDict) {
            embedded = Boolean(
              desc.get(PDFName.of('FontFile')) ||
                desc.get(PDFName.of('FontFile2')) ||
                desc.get(PDFName.of('FontFile3'))
            );
          }

          const key = `${baseName}|${subtype}|${embedded}`;
          const existing = map.get(key);
          if (existing) {
            if (!existing.pages.includes(pageNum)) existing.pages.push(pageNum);
          } else {
            map.set(key, {
              name: baseName,
              subtype,
              encoding,
              embedded,
              pages: [pageNum],
            });
          }
        }
      }

      const fonts = Array.from(map.values()).sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      const csv = [
        'BaseFont,Subtype,Encoding,Embedded,Pages',
        ...fonts.map((f) =>
          [
            escapeCsvCell(f.name),
            escapeCsvCell(f.subtype),
            escapeCsvCell(f.encoding),
            f.embedded ? 'Yes' : 'No',
            escapeCsvCell(f.pages.join(' ')),
          ].join(',')
        ),
      ].join('\n');

      return { fonts, csvBytes: new TextEncoder().encode(csv) };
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
              onClick={handleInspect}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Extract Fonts List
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
        resultBytes={runner.result?.csvBytes}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-fonts.csv` : 'fonts.csv'
        }
        resultMimeType="text/csv;charset=utf-8"
        resultTitle={
          runner.result
            ? `Detected ${runner.result.fonts.length} font(s)`
            : undefined
        }
      />

      {runner.result && (
        <div className="overflow-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
              <tr>
                <th className="px-4 py-2.5">Font Name</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Encoding</th>
                <th className="px-4 py-2.5">Embedded</th>
                <th className="px-4 py-2.5">Pages</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {runner.result.fonts.map((f, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 font-medium">{f.name}</td>
                  <td className="px-4 py-2">{f.subtype}</td>
                  <td className="px-4 py-2">{f.encoding}</td>
                  <td className="px-4 py-2">{f.embedded ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-2">{f.pages.slice(0, 12).join(', ')}{f.pages.length > 12 ? '…' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
