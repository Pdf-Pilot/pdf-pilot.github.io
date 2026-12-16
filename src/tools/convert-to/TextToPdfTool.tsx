import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { generatePdfFromBlocks } from '../../utils/pdfGenerate';

export default function TextToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [text, setText] = useState('');
  const [filename, setFilename] = useState('document');
  const [fontSize, setFontSize] = useState(11);
  const [mono, setMono] = useState(false);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    recordRecentFile(f.name, f.size, 'text-to-pdf');
    setFilename(f.name.replace(/\.[^.]+$/, '') || 'document');
    setText(await f.text());
    runner.clearOutput();
  };

  const handleConvert = async () => {
    if (!text.trim()) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(45, 'Paginating text...');
      return generatePdfFromBlocks(
        [{ text, fontSize, mono, spaceAfter: 4 }],
        { title: filename }
      );
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".txt,text/plain"
        onFiles={handleFile}
        label="Drop a .txt file or paste text below"
      />

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <span>Font Size:</span>
            <input
              type="number"
              min={8}
              max={24}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value) || 11)}
              className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={mono}
              onChange={(e) => setMono(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Monospace font
          </label>
        </div>

        <textarea
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste or type text here..."
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
        />

        <button
          type="button"
          disabled={!text.trim() || runner.progress !== null}
          onClick={handleConvert}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Convert Text to PDF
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
