import { PDFDocument, PageSizes, StandardFonts, rgb } from '@cantoo/pdf-lib';

export interface StyledTextBlock {
  text: string;
  fontSize?: number;
  bold?: boolean;
  mono?: boolean;
  spaceAfter?: number;
  indent?: number;
  color?: [number, number, number];
}

const WINANSI_EXTRA = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030,
  0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022,
  0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
]);

function isWinAnsiSafe(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code <= 0xff) continue;
    if (!WINANSI_EXTRA.has(code)) return false;
  }
  return true;
}

function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/\t/g, '  ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '--')
    .replace(/\u2026/g, '...')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '?');
}

/**
 * Generates a paginated PDF from styled blocks.
 * Uses pure vector Type1 fonts for Latin/WinAnsi text, and falls back to
 * high-DPI Canvas Unicode rendering if non-WinAnsi characters (e.g. Hindi) are present.
 */
export async function generatePdfFromBlocks(
  blocks: StyledTextBlock[],
  options: {
    pageWidth?: number;
    pageHeight?: number;
    margin?: number;
    title?: string;
  } = {}
): Promise<Uint8Array> {
  const pageWidth = options.pageWidth ?? PageSizes.A4[0];
  const pageHeight = options.pageHeight ?? PageSizes.A4[1];
  const margin = options.margin ?? 48;

  const hasNonWinAnsi = blocks.some((b) => !isWinAnsiSafe(b.text));
  if (hasNonWinAnsi && typeof document !== 'undefined') {
    return generateUnicodeCanvasPdf(blocks, { pageWidth, pageHeight, margin, title: options.title });
  }

  const doc = await PDFDocument.create();
  if (options.title) doc.setTitle(sanitizeWinAnsi(options.title));
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);

  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  const maxWidth = pageWidth - margin * 2;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = doc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  for (const block of blocks) {
    const fontSize = block.fontSize ?? 11;
    const lineHeight = fontSize * 1.4;
    const indent = block.indent ?? 0;
    const font = block.mono ? mono : block.bold ? bold : regular;
    const availW = Math.max(60, maxWidth - indent);
    const color = block.color
      ? rgb(block.color[0], block.color[1], block.color[2])
      : rgb(0.1, 0.12, 0.16);

    const paragraphs = sanitizeWinAnsi(block.text).split(/\r?\n/);
    for (const para of paragraphs) {
      if (!para.trim()) {
        y -= lineHeight * 0.6;
        ensureSpace(lineHeight);
        continue;
      }
      const words = para.split(/\s+/);
      let line = '';
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, fontSize) <= availW) {
          line = candidate;
        } else {
          if (line) {
            ensureSpace(lineHeight);
            page.drawText(line, {
              x: margin + indent,
              y: y - fontSize,
              size: fontSize,
              font,
              color,
            });
            y -= lineHeight;
            line = word;
          } else {
            // Break overlong token
            ensureSpace(lineHeight);
            page.drawText(word, {
              x: margin + indent,
              y: y - fontSize,
              size: fontSize,
              font,
              color,
            });
            y -= lineHeight;
            line = '';
          }
        }
      }
      if (line) {
        ensureSpace(lineHeight);
        page.drawText(line, {
          x: margin + indent,
          y: y - fontSize,
          size: fontSize,
          font,
          color,
        });
        y -= lineHeight;
      }
    }
    y -= block.spaceAfter ?? 6;
  }

  return doc.save({ useObjectStreams: true });
}

async function generateUnicodeCanvasPdf(
  blocks: StyledTextBlock[],
  opts: { pageWidth: number; pageHeight: number; margin: number; title?: string }
): Promise<Uint8Array> {
  const scale = 2;
  const cw = Math.round(opts.pageWidth * scale);
  const ch = Math.round(opts.pageHeight * scale);
  const margin = opts.margin * scale;
  const maxWidth = cw - margin * 2;

  const doc = await PDFDocument.create();
  if (opts.title) doc.setTitle(opts.title);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;

  const initPage = () => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
  };
  initPage();
  let y = margin;

  const flushPage = async () => {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Canvas encode failed'))),
        'image/png'
      )
    );
    const pngBytes = new Uint8Array(await blob.arrayBuffer());
    const img = await doc.embedPng(pngBytes);
    const page = doc.addPage([opts.pageWidth, opts.pageHeight]);
    page.drawImage(img, {
      x: 0,
      y: 0,
      width: opts.pageWidth,
      height: opts.pageHeight,
    });
    initPage();
    y = margin;
  };

  try {
    for (const block of blocks) {
      const fontSize = (block.fontSize ?? 11) * scale;
      const lineHeight = fontSize * 1.45;
      const indent = (block.indent ?? 0) * scale;
      const weight = block.bold ? '700 ' : '';
      const family = block.mono
        ? 'ui-monospace, monospace'
        : 'system-ui, "Noto Sans Devanagari", sans-serif';
      ctx.font = `${weight}${fontSize}px ${family}`;
      ctx.fillStyle = '#111827';
      const availW = Math.max(100, maxWidth - indent);

      for (const para of block.text.split(/\r?\n/)) {
        if (!para.trim()) {
          y += lineHeight * 0.6;
          if (y + lineHeight > ch - margin) await flushPage();
          continue;
        }
        const words = para.split(/\s+/);
        let line = '';
        for (const w of words) {
          const cand = line ? `${line} ${w}` : w;
          if (ctx.measureText(cand).width <= availW) {
            line = cand;
          } else {
            if (y + lineHeight > ch - margin) await flushPage();
            if (line) {
              ctx.fillText(line, margin + indent, y + fontSize);
              y += lineHeight;
              line = w;
            } else {
              ctx.fillText(w, margin + indent, y + fontSize);
              y += lineHeight;
              line = '';
            }
          }
        }
        if (line) {
          if (y + lineHeight > ch - margin) await flushPage();
          ctx.fillText(line, margin + indent, y + fontSize);
          y += lineHeight;
        }
      }
      y += (block.spaceAfter ?? 6) * scale;
    }

    if (y > margin || doc.getPageCount() === 0) {
      await flushPage();
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }

  return doc.save({ useObjectStreams: true });
}
