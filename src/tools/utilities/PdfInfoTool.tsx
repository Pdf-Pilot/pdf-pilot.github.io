import { useState } from 'react';
import { PDFDict, PDFDocument, PDFName } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { useAppStore } from '../../store/useAppStore';
import { formatBytes } from '../../utils/format';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

interface PdfDetails {
  fileName: string;
  fileSize: number;
  pdfVersion: string;
  pageCount: number;
  encrypted: boolean;
  tagged: boolean;
  linearizedHint: boolean;
  pageSizes: string[];
  info: Record<string, string>;
}

export default function PdfInfoTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const [details, setDetails] = useState<PdfDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inspectFile = async (files: File[]) => {
    const f = files[0];
    recordRecentFile(f.name, f.size, 'pdf-info');
    setError(null);
    setDetails(null);

    try {
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const header = new TextDecoder().decode(bytes.slice(0, 16));
      const verMatch = /%PDF-(\d+\.\d+)/.exec(header);
      const headChunk = new TextDecoder().decode(bytes.slice(0, 2048));
      const linearizedHint = /\/Linearized\s+1/.test(headChunk);

      let encrypted = false;
      let tagged = false;
      try {
        const libDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        encrypted = libDoc.isEncrypted;
        const markInfo = libDoc.context.lookup(
          libDoc.catalog.get(PDFName.of('MarkInfo'))
        );
        if (markInfo instanceof PDFDict) {
          tagged = markInfo.get(PDFName.of('Marked'))?.toString() === 'true';
        }
      } catch {
        // fallback below
      }

      const jsDoc = await loadPdfJsDocument(bytes);
      try {
        const meta = await jsDoc.getMetadata().catch(() => null);
        const infoObj = (meta?.info ?? {}) as Record<string, unknown>;
        const cleanInfo: Record<string, string> = {};
        for (const [k, v] of Object.entries(infoObj)) {
          if (v !== undefined && v !== null && String(v).trim() !== '') {
            cleanInfo[k] = typeof v === 'object' ? JSON.stringify(v) : String(v);
          }
        }
        if (infoObj.PDFFormatVersion) {
          // prefer pdfjs detected version if available
        }

        const sizeSet = new Set<string>();
        const limit = Math.min(jsDoc.numPages, 30);
        for (let p = 1; p <= limit; p++) {
          const pg = await jsDoc.getPage(p);
          const vp = pg.getViewport({ scale: 1 });
          sizeSet.add(
            `${Math.round(vp.width)} × ${Math.round(vp.height)} pt (${(
              vp.width / 72
            ).toFixed(2)} × ${(vp.height / 72).toFixed(2)} in)`
          );
          pg.cleanup();
        }

        setDetails({
          fileName: f.name,
          fileSize: f.size,
          pdfVersion: String(infoObj.PDFFormatVersion || verMatch?.[1] || 'Unknown'),
          pageCount: jsDoc.numPages,
          encrypted: encrypted || Boolean(infoObj.IsEncrypted),
          tagged,
          linearizedHint: linearizedHint || Boolean(infoObj.IsLinearized),
          pageSizes: Array.from(sizeSet),
          info: cleanInfo,
        });
      } finally {
        await destroyPdfJsDocument(jsDoc);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to inspect PDF.');
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone onFiles={inspectFile} />

      {error && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {details && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">{details.fileName}</h2>
          <dl className="grid gap-3 sm:grid-cols-3 text-sm">
            {[
              ['File Size', formatBytes(details.fileSize)],
              ['PDF Version', details.pdfVersion],
              ['Page Count', String(details.pageCount)],
              ['Encrypted', details.encrypted ? 'Yes' : 'No'],
              ['Tagged (PDF/UA)', details.tagged ? 'Yes' : 'No'],
              ['Linearized (Fast Web View)', details.linearizedHint ? 'Yes' : 'No'],
            ].map(([k, v]) => (
              <div
                key={k}
                className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"
              >
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="mt-0.5 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-1 text-sm">
            <h3 className="font-semibold">Page Dimensions</h3>
            <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300">
              {details.pageSizes.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <h3 className="font-semibold">Document Metadata</h3>
            <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {Object.entries(details.info).map(([k, v]) => (
                    <tr key={k}>
                      <th className="w-44 bg-slate-50 px-3 py-2 font-semibold dark:bg-slate-950">
                        {k}
                      </th>
                      <td className="px-3 py-2 break-all">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
