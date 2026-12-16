import { useState } from 'react';
import { PDFDocument, PageSizes, StandardFonts, rgb } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';

function parseCsv(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

export default function CsvToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();

  const [csvText, setCsvText] = useState(
    'Name,Department,Role,Status\nAarav,Engineering,Lead,Active\nPriya,Design,UX,Active\nRohan,Operations,Analyst,Pending'
  );
  const [filename, setFilename] = useState('table');
  const [landscape, setLandscape] = useState(true);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    recordRecentFile(f.name, f.size, 'csv-to-pdf');
    setFilename(f.name.replace(/\.[^.]+$/, '') || 'table');
    setCsvText(await f.text());
    runner.clearOutput();
  };

  const handleConvert = async () => {
    if (!csvText.trim()) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Building table PDF...');
      const delim =
        csvText.includes('\t') && !csvText.includes(',') ? '\t' : ',';
      const rows = parseCsv(csvText, delim);
      if (rows.length === 0) throw new Error('No table rows found.');

      const colCount = Math.max(...rows.map((r) => r.length));
      const [pw, ph] = landscape
        ? [PageSizes.A4[1], PageSizes.A4[0]]
        : PageSizes.A4;
      const margin = 36;
      const tableW = pw - margin * 2;
      const colW = tableW / colCount;
      const rowH = 22;

      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);

      let page = doc.addPage([pw, ph]);
      let y = ph - margin;

      for (let r = 0; r < rows.length; r++) {
        if (y - rowH < margin) {
          page = doc.addPage([pw, ph]);
          y = ph - margin;
        }
        const isHeader = r === 0;
        if (isHeader) {
          page.drawRectangle({
            x: margin,
            y: y - rowH,
            width: tableW,
            height: rowH,
            color: rgb(0.92, 0.95, 0.99),
          });
        }

        for (let c = 0; c < colCount; c++) {
          const cellX = margin + c * colW;
          page.drawRectangle({
            x: cellX,
            y: y - rowH,
            width: colW,
            height: rowH,
            borderColor: rgb(0.8, 0.84, 0.88),
            borderWidth: 0.5,
          });
          const raw = (rows[r][c] || '').replace(/[^\x20-\xFF]/g, '?');
          const maxChars = Math.max(4, Math.floor((colW - 8) / 5.2));
          const text =
            raw.length > maxChars ? raw.slice(0, maxChars - 1) + '…' : raw;
          page.drawText(text, {
            x: cellX + 4,
            y: y - 15,
            size: 9,
            font: isHeader ? bold : font,
            color: rgb(0.1, 0.12, 0.16),
          });
        }
        y -= rowH;
      }

      return doc.save({ useObjectStreams: true });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".csv,.tsv,text/csv,text/tab-separated-values"
        onFiles={handleFile}
        label="Drop a .csv / .tsv file or paste data below"
      />

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={landscape}
            onChange={(e) => setLandscape(e.target.checked)}
            className="h-4 w-4 rounded"
          />
          Landscape page layout (recommended for wide tables)
        </label>
        <textarea
          rows={8}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
        />
        <button
          type="button"
          disabled={!csvText.trim() || runner.progress !== null}
          onClick={handleConvert}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Convert CSV to PDF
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
