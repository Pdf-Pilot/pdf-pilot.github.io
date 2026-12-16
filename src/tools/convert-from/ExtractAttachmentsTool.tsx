import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFRawStream,
  PDFString,
} from '@cantoo/pdf-lib';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { DownloadButton } from '../../components/DownloadButton';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { formatBytes, stripPdfExt } from '../../utils/format';

interface AttachmentItem {
  name: string;
  data: Uint8Array;
}

interface ExtractAttResult {
  attachments: AttachmentItem[];
  zipBytes: Uint8Array;
}

async function decodeStreamIfDeflate(stream: PDFRawStream): Promise<Uint8Array> {
  const raw = stream.contents;
  const filter = stream.dict.get(PDFName.of('Filter'));
  const isFlate =
    filter?.toString() === '/FlateDecode' ||
    (filter instanceof PDFArray &&
      filter.asArray().some((f) => f.toString() === '/FlateDecode'));

  if (!isFlate || typeof DecompressionStream === 'undefined') {
    return raw;
  }

  try {
    const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
    const ds = new DecompressionStream('deflate');
    const decompressed = new Response(
      new Blob([ab]).stream().pipeThrough(ds)
    );
    return new Uint8Array(await decompressed.arrayBuffer());
  } catch {
    return raw;
  }
}

export default function ExtractAttachmentsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('extract-attachments');
  const runner = useWorkerRunner<ExtractAttResult>();

  const handleExtract = async () => {
    if (!loaded) return;

    await runner.runAsync(async (onProgress) => {
      onProgress(20, 'Inspecting PDF Names & Annotations...');
      const pdfDoc = await PDFDocument.load(loaded.bytes);
      const found: AttachmentItem[] = [];

      const readFileSpec = async (specObj: unknown, fallbackName: string) => {
        const spec = pdfDoc.context.lookup(specObj as any);
        if (!(spec instanceof PDFDict)) return;
        const uf = spec.get(PDFName.of('UF')) ?? spec.get(PDFName.of('F'));
        let name = fallbackName;
        if (uf instanceof PDFString || uf instanceof PDFHexString) {
          name = uf.decodeText() || fallbackName;
        }
        const ef = pdfDoc.context.lookup(spec.get(PDFName.of('EF')));
        if (!(ef instanceof PDFDict)) return;
        const streamRef = ef.get(PDFName.of('UF')) ?? ef.get(PDFName.of('F'));
        const stream = pdfDoc.context.lookup(streamRef);
        if (stream instanceof PDFRawStream) {
          const data = await decodeStreamIfDeflate(stream);
          found.push({ name, data });
        }
      };

      const walkNameTree = async (nodeObj: unknown) => {
        const node = pdfDoc.context.lookup(nodeObj as any);
        if (!(node instanceof PDFDict)) return;
        const names = pdfDoc.context.lookup(node.get(PDFName.of('Names')));
        if (names instanceof PDFArray) {
          for (let i = 0; i + 1 < names.size(); i += 2) {
            const keyObj = names.get(i);
            const fallback =
              keyObj instanceof PDFString || keyObj instanceof PDFHexString
                ? keyObj.decodeText()
                : `attachment-${found.length + 1}`;
            await readFileSpec(names.get(i + 1), fallback);
          }
        }
        const kids = pdfDoc.context.lookup(node.get(PDFName.of('Kids')));
        if (kids instanceof PDFArray) {
          for (let i = 0; i < kids.size(); i++) {
            await walkNameTree(kids.get(i));
          }
        }
      };

      const namesDict = pdfDoc.context.lookup(
        pdfDoc.catalog.get(PDFName.of('Names'))
      );
      if (namesDict instanceof PDFDict) {
        await walkNameTree(namesDict.get(PDFName.of('EmbeddedFiles')));
      }

      for (const page of pdfDoc.getPages()) {
        const annots = pdfDoc.context.lookup(page.node.get(PDFName.of('Annots')));
        if (!(annots instanceof PDFArray)) continue;
        for (let i = 0; i < annots.size(); i++) {
          const annot = pdfDoc.context.lookup(annots.get(i));
          if (
            annot instanceof PDFDict &&
            annot.get(PDFName.of('Subtype'))?.toString() === '/FileAttachment'
          ) {
            await readFileSpec(
              annot.get(PDFName.of('FS')),
              `annotation-file-${found.length + 1}`
            );
          }
        }
      }

      if (found.length === 0) {
        throw new Error('No embedded attachments found in this PDF.');
      }

      onProgress(85, 'Packaging ZIP...');
      const zip = new JSZip();
      for (const item of found) {
        zip.file(item.name, item.data);
      }
      const zipBytes = await zip.generateAsync({ type: 'uint8array' });
      return { attachments: found, zipBytes };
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
          <span className="text-sm font-semibold">{loaded.file.name}</span>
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
              onClick={handleExtract}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Extract Attachments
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
        resultBytes={runner.result?.zipBytes}
        resultFilename={
          loaded
            ? `${stripPdfExt(loaded.file.name)}-attachments.zip`
            : 'attachments.zip'
        }
        resultMimeType="application/zip"
        resultTitle={
          runner.result
            ? `Found ${runner.result.attachments.length} attachment(s)`
            : undefined
        }
      />

      {runner.result && (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {runner.result.attachments.map((att, idx) => (
            <div
              key={`${att.name}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <p className="text-sm font-medium">{att.name}</p>
                <p className="text-xs text-slate-400">
                  {formatBytes(att.data.byteLength)}
                </p>
              </div>
              <DownloadButton
                bytes={att.data}
                filename={att.name}
                mimeType="application/octet-stream"
                label="Download"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
