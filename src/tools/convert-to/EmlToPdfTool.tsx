import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { useAppStore } from '../../store/useAppStore';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import {
  generatePdfFromBlocks,
  type StyledTextBlock,
} from '../../utils/pdfGenerate';
import { htmlToStyledBlocks } from './HtmlToPdfTool';

function decodeQuotedPrintable(input: string): string {
  return input
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-Fa-f]{2})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function parseEml(raw: string): {
  subject: string;
  from: string;
  to: string;
  date: string;
  bodyBlocks: StyledTextBlock[];
} {
  const splitIdx = raw.search(/\r?\n\r?\n/);
  const headerPart = splitIdx >= 0 ? raw.slice(0, splitIdx) : raw;
  const bodyPart = splitIdx >= 0 ? raw.slice(splitIdx).trim() : '';

  const unfolded = headerPart.replace(/\r?\n[ \t]+/g, ' ');
  const getHeader = (name: string) => {
    const m = new RegExp(`^${name}:\\s*(.*)$`, 'im').exec(unfolded);
    return m ? m[1].trim() : '';
  };

  const subject = getHeader('Subject') || '(No Subject)';
  const from = getHeader('From');
  const to = getHeader('To');
  const date = getHeader('Date');
  const contentType = getHeader('Content-Type');
  const encoding = getHeader('Content-Transfer-Encoding').toLowerCase();

  const boundaryMatch = /boundary="?([^";\s]+)"?/i.exec(contentType);
  let plainBody = '';
  let htmlBody = '';

  if (boundaryMatch) {
    const boundary = boundaryMatch[1];
    const parts = bodyPart.split(`--${boundary}`);
    for (const part of parts) {
      const pSplit = part.search(/\r?\n\r?\n/);
      if (pSplit < 0) continue;
      const pHeaders = part.slice(0, pSplit);
      let pBody = part.slice(pSplit).trim();
      if (/quoted-printable/i.test(pHeaders)) pBody = decodeQuotedPrintable(pBody);
      else if (/base64/i.test(pHeaders)) {
        try {
          pBody = atob(pBody.replace(/\s+/g, ''));
        } catch {
          // keep raw
        }
      }
      if (/text\/plain/i.test(pHeaders) && !plainBody) plainBody = pBody;
      else if (/text\/html/i.test(pHeaders) && !htmlBody) htmlBody = pBody;
    }
  } else {
    let decoded = bodyPart;
    if (encoding.includes('quoted-printable')) decoded = decodeQuotedPrintable(decoded);
    else if (encoding.includes('base64')) {
      try {
        decoded = atob(decoded.replace(/\s+/g, ''));
      } catch {
        // ignore
      }
    }
    if (/text\/html/i.test(contentType)) htmlBody = decoded;
    else plainBody = decoded;
  }

  const bodyBlocks: StyledTextBlock[] = plainBody
    ? [{ text: plainBody, fontSize: 10.5, spaceAfter: 6 }]
    : htmlBody
      ? htmlToStyledBlocks(htmlBody)
      : [{ text: '(Empty message body)', fontSize: 10.5 }];

  return { subject, from, to, date, bodyBlocks };
}

export default function EmlToPdfTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const runner = useWorkerRunner<Uint8Array>();
  const [file, setFile] = useState<File | null>(null);

  const handleConvert = async () => {
    if (!file) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Parsing email headers and body...');
      const raw = await file.text();
      const parsed = parseEml(raw);

      const blocks: StyledTextBlock[] = [
        { text: parsed.subject, fontSize: 16, bold: true, spaceAfter: 8 },
        ...(parsed.from
          ? [{ text: `From: ${parsed.from}`, fontSize: 10, bold: true, spaceAfter: 2 }]
          : []),
        ...(parsed.to
          ? [{ text: `To: ${parsed.to}`, fontSize: 10, spaceAfter: 2 }]
          : []),
        ...(parsed.date
          ? [{ text: `Date: ${parsed.date}`, fontSize: 10, spaceAfter: 10 }]
          : []),
        { text: '────────────────────────────────────────', fontSize: 10, spaceAfter: 8 },
        ...parsed.bodyBlocks,
      ];

      return generatePdfFromBlocks(blocks, { title: parsed.subject });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept=".eml,message/rfc822"
        selectedFiles={file ? [file] : []}
        onFiles={(files) => {
          setFile(files[0]);
          recordRecentFile(files[0].name, files[0].size, 'eml-to-pdf');
          runner.clearOutput();
        }}
        label="Drop a .eml email file"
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
            Convert Email to PDF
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
          file ? `${file.name.replace(/\.eml$/i, '')}.pdf` : 'email.pdf'
        }
      />
    </div>
  );
}
