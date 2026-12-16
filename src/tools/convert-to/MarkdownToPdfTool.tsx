import { useState } from 'react';
import { marked } from 'marked';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { generatePdfFromBlocks } from '../../utils/pdfGenerate';
import { htmlToStyledBlocks } from './HtmlToPdfTool';

export default function MarkdownToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [md, setMd] = useState(
    '# Markdown Document\n\nWrite or upload a `.md` file to export a clean PDF.\n\n## Features\n- Headings & paragraphs\n- Bullet lists\n- Code blocks\n'
  );
  const [filename, setFilename] = useState('markdown-doc');

  const handleFile = async (files: File[]) => {
    const f = files[0];
    recordRecentFile(f.name, f.size, 'markdown-to-pdf');
    setFilename(f.name.replace(/\.[^.]+$/, '') || 'markdown-doc');
    setMd(await f.text());
    runner.clearOutput();
  };

  const handleConvert = async () => {
    if (!md.trim()) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(40, 'Rendering Markdown to PDF...');
      const html = await marked.parse(md);
      const blocks = htmlToStyledBlocks(html);
      return generatePdfFromBlocks(blocks, { title: filename });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".md,.markdown,text/markdown,text/plain"
        onFiles={handleFile}
        label="Drop a .md file or type Markdown below"
      />

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <textarea
          rows={10}
          value={md}
          onChange={(e) => setMd(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="button"
          disabled={!md.trim() || runner.progress !== null}
          onClick={handleConvert}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Convert Markdown to PDF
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
