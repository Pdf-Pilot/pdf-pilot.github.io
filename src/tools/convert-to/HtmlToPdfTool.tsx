import { useState } from 'react';
import DOMPurify from 'dompurify';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import {
  generatePdfFromBlocks,
  type StyledTextBlock,
} from '../../utils/pdfGenerate';

export function htmlToStyledBlocks(rawHtml: string): StyledTextBlock[] {
  const clean = DOMPurify.sanitize(rawHtml, {
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'img', 'video', 'audio', 'link'],
  });
  const doc = new DOMParser().parseFromString(clean, 'text/html');
  const blocks: StyledTextBlock[] = [];

  const walk = (el: Element) => {
    const tag = el.tagName.toLowerCase();
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;

    if (tag === 'h1') {
      blocks.push({ text, fontSize: 20, bold: true, spaceAfter: 8 });
      return;
    }
    if (tag === 'h2') {
      blocks.push({ text, fontSize: 16, bold: true, spaceAfter: 6 });
      return;
    }
    if (tag === 'h3' || tag === 'h4') {
      blocks.push({ text, fontSize: 13, bold: true, spaceAfter: 5 });
      return;
    }
    if (tag === 'pre' || tag === 'code') {
      blocks.push({ text: el.textContent || text, fontSize: 9.5, mono: true, spaceAfter: 6 });
      return;
    }
    if (tag === 'li') {
      blocks.push({ text: `• ${text}`, fontSize: 11, indent: 14, spaceAfter: 3 });
      return;
    }
    if (tag === 'p' || tag === 'blockquote' || tag === 'tr') {
      blocks.push({
        text,
        fontSize: 11,
        indent: tag === 'blockquote' ? 16 : 0,
        spaceAfter: 6,
      });
      return;
    }
    if (el.children.length === 0) {
      blocks.push({ text, fontSize: 11, spaceAfter: 5 });
      return;
    }
    for (const child of Array.from(el.children)) {
      walk(child);
    }
  };

  for (const child of Array.from(doc.body.children)) {
    walk(child);
  }

  if (blocks.length === 0 && doc.body.textContent?.trim()) {
    blocks.push({ text: doc.body.textContent.trim(), fontSize: 11 });
  }
  return blocks;
}

export default function HtmlToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [html, setHtml] = useState(
    '<h1>Sample Offline Report</h1>\n<p>This HTML is parsed locally and stripped of external URLs before generating PDF.</p>\n<ul><li>100% client-side</li><li>Zero network calls</li></ul>'
  );
  const [filename, setFilename] = useState('webpage');

  const handleFile = async (files: File[]) => {
    const f = files[0];
    recordRecentFile(f.name, f.size, 'html-to-pdf');
    setFilename(f.name.replace(/\.[^.]+$/, '') || 'webpage');
    setHtml(await f.text());
    runner.clearOutput();
  };

  const handleConvert = async () => {
    if (!html.trim()) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(40, 'Sanitizing & laying out HTML...');
      const blocks = htmlToStyledBlocks(html);
      return generatePdfFromBlocks(blocks, { title: filename });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".html,.htm,text/html"
        onFiles={handleFile}
        label="Drop a local .html/.htm file or paste HTML below"
      />

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs text-slate-500">
          URL-free mode: external scripts, stylesheets, and remote images are stripped so no external URLs are ever fetched.
        </p>
        <textarea
          rows={10}
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="button"
          disabled={!html.trim() || runner.progress !== null}
          onClick={handleConvert}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Convert HTML to PDF
        </button>
      </div>

      <ToolStatusArea
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={`${filename}.pdf`}
      />
    </div>
  );
}
