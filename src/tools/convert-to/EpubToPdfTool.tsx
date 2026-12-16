import { useState } from 'react';
import JSZip from 'jszip';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import {
  generatePdfFromBlocks,
  type StyledTextBlock,
} from '../../utils/pdfGenerate';
import { htmlToStyledBlocks } from './HtmlToPdfTool';

export default function EpubToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();
  const [file, setFile] = useState<File | null>(null);

  const handleConvert = async () => {
    if (!file) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(15, 'Reading EPUB archive...');
      const zip = await JSZip.loadAsync(await file.arrayBuffer());

      const containerXml = await zip.file('META-INF/container.xml')?.async('text');
      let opfPath = '';
      if (containerXml) {
        const containerDoc = new DOMParser().parseFromString(
          containerXml,
          'application/xml'
        );
        opfPath =
          containerDoc
            .querySelector('rootfile')
            ?.getAttribute('full-path') || '';
      }
      if (!opfPath) {
        const found = Object.keys(zip.files).find((k) => k.endsWith('.opf'));
        if (found) opfPath = found;
      }

      const opfDir = opfPath.includes('/')
        ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1)
        : '';

      const chapterFiles: string[] = [];
      let bookTitle = file.name.replace(/\.epub$/i, '');

      if (opfPath && zip.file(opfPath)) {
        const opfText = await zip.file(opfPath)!.async('text');
        const opfDoc = new DOMParser().parseFromString(opfText, 'application/xml');
        const titleEl = opfDoc.querySelector('title');
        if (titleEl?.textContent) bookTitle = titleEl.textContent.trim();

        const manifest = new Map<string, string>();
        opfDoc.querySelectorAll('manifest > item').forEach((item) => {
          const id = item.getAttribute('id');
          const href = item.getAttribute('href');
          if (id && href) manifest.set(id, decodeURIComponent(href));
        });

        opfDoc.querySelectorAll('spine > itemref').forEach((ref) => {
          const idref = ref.getAttribute('idref');
          const href = idref ? manifest.get(idref) : null;
          if (href) chapterFiles.push(`${opfDir}${href}`);
        });
      }

      if (chapterFiles.length === 0) {
        for (const name of Object.keys(zip.files).sort()) {
          if (/\.(xhtml|html|htm)$/i.test(name)) chapterFiles.push(name);
        }
      }

      const blocks: StyledTextBlock[] = [
        { text: bookTitle, fontSize: 22, bold: true, spaceAfter: 16 },
      ];

      for (let i = 0; i < chapterFiles.length; i++) {
        onProgress(
          20 + Math.round((i / Math.max(1, chapterFiles.length)) * 60),
          `Parsing chapter ${i + 1}/${chapterFiles.length}...`
        );
        const f = zip.file(chapterFiles[i]);
        if (!f) continue;
        const xhtml = await f.async('text');
        blocks.push(...htmlToStyledBlocks(xhtml));
        blocks.push({ text: '', spaceAfter: 10 });
      }

      onProgress(85, 'Generating PDF...');
      return generatePdfFromBlocks(blocks, { title: bookTitle });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".epub,application/epub+zip"
        selectedFiles={file ? [file] : []}
        onFiles={(files) => {
          setFile(files[0]);
          recordRecentFile(files[0].name, files[0].size, 'epub-to-pdf');
          runner.clearOutput();
        }}
        label="Drop a text-based .epub e-book"
      />

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-sm font-semibold">{file.name}</span>
          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleConvert}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Convert EPUB to PDF
          </button>
        </div>
      )}

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={
          file ? `${file.name.replace(/\.epub$/i, '')}.pdf` : 'book.pdf'
        }
      />
    </div>
  );
}
