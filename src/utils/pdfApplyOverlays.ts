import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFString,
  StandardFonts,
  degrees,
  rgb,
} from '@cantoo/pdf-lib';
import type { CanvasOverlayItem } from '../components/InteractivePdfCanvas';
import {
  destroyPdfJsDocument,
  loadPdfJsDocument,
  renderPageToCanvas,
} from './pdfjs';

function hexToRgbTuple(hex = '#000000'): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function safeWinAnsi(str: string): string {
  return str.replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '?');
}

async function dataUrlToBytes(dataUrl: string): Promise<Uint8Array> {
  const res = await fetch(dataUrl);
  return new Uint8Array(await res.arrayBuffer());
}

export async function applyOverlaysToPdf(
  pdfBytes: Uint8Array,
  items: CanvasOverlayItem[],
  onProgress?: (p: number, msg?: string) => void
): Promise<Uint8Array> {
  const redactItems = items.filter((it) => it.type === 'redact');
  const regularItems = items.filter((it) => it.type !== 'redact');

  let workingBytes = pdfBytes;

  if (regularItems.length > 0) {
    onProgress?.(25, 'Applying annotations & edits...');
    const doc = await PDFDocument.load(workingBytes);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
    const form = doc.getForm();
    const imgCache = new Map<string, Awaited<ReturnType<PDFDocument['embedPng']>>>();

    for (let idx = 0; idx < regularItems.length; idx++) {
      const it = regularItems[idx];
      const pageIdx = Math.max(0, Math.min(doc.getPageCount() - 1, it.page - 1));
      const page = doc.getPage(pageIdx);
      const { width: pw, height: ph } = page.getSize();

      const xPt = it.x * pw;
      const wPt = it.w * pw;
      const hPt = it.h * ph;
      const yPt = ph - (it.y + it.h) * ph;
      const [r, g, b] = hexToRgbTuple(it.color || '#111827');

      if (it.type === 'text') {
        const size = it.fontSize || 14;
        page.drawText(safeWinAnsi(it.text || ''), {
          x: xPt,
          y: yPt + Math.max(2, hPt - size),
          size,
          font,
          color: rgb(r, g, b),
        });
      } else if (it.type === 'stamp') {
        const size = it.fontSize || 20;
        const rot = it.rotation ?? -12;
        page.drawRectangle({
          x: xPt,
          y: yPt,
          width: wPt,
          height: hPt,
          borderColor: rgb(r, g, b),
          borderWidth: 2.5,
          opacity: it.opacity ?? 0.85,
          rotate: degrees(rot),
        });
        page.drawText(safeWinAnsi((it.text || 'APPROVED').toUpperCase()), {
          x: xPt + 8,
          y: yPt + hPt / 2 - size / 3,
          size,
          font: boldFont,
          color: rgb(r, g, b),
          opacity: it.opacity ?? 0.85,
          rotate: degrees(rot),
        });
      } else if (it.type === 'image' && it.imageUrl) {
        let emb = imgCache.get(it.imageUrl);
        if (!emb) {
          const bytes = await dataUrlToBytes(it.imageUrl);
          emb = await doc.embedPng(bytes);
          imgCache.set(it.imageUrl, emb);
        }
        page.drawImage(emb, {
          x: xPt,
          y: yPt,
          width: wPt,
          height: hPt,
          opacity: it.opacity ?? 1,
        });
      } else if (it.type === 'rect') {
        page.drawRectangle({
          x: xPt,
          y: yPt,
          width: wPt,
          height: hPt,
          borderColor: rgb(r, g, b),
          borderWidth: it.strokeWidth ?? 2,
        });
      } else if (it.type === 'circle') {
        page.drawEllipse({
          x: xPt + wPt / 2,
          y: yPt + hPt / 2,
          xScale: wPt / 2,
          yScale: hPt / 2,
          borderColor: rgb(r, g, b),
          borderWidth: it.strokeWidth ?? 2,
        });
      } else if (it.type === 'line' || it.type === 'arrow') {
        const startX = xPt;
        const startY = yPt;
        const endX = xPt + wPt;
        const endY = yPt + hPt;
        const sw = it.strokeWidth ?? 2;
        page.drawLine({
          start: { x: startX, y: startY },
          end: { x: endX, y: endY },
          thickness: sw,
          color: rgb(r, g, b),
        });
        if (it.type === 'arrow') {
          const angle = Math.atan2(endY - startY, endX - startX);
          const headLen = Math.max(10, sw * 4);
          const a1 = angle + Math.PI * 0.82;
          const a2 = angle - Math.PI * 0.82;
          page.drawLine({
            start: { x: endX, y: endY },
            end: {
              x: endX + Math.cos(a1) * headLen,
              y: endY + Math.sin(a1) * headLen,
            },
            thickness: sw,
            color: rgb(r, g, b),
          });
          page.drawLine({
            start: { x: endX, y: endY },
            end: {
              x: endX + Math.cos(a2) * headLen,
              y: endY + Math.sin(a2) * headLen,
            },
            thickness: sw,
            color: rgb(r, g, b),
          });
        }
      } else if (it.type === 'highlight') {
        page.drawRectangle({
          x: xPt,
          y: yPt,
          width: wPt,
          height: hPt,
          color: rgb(r, g, b),
          opacity: it.opacity ?? 0.35,
        });
      } else if (it.type === 'underline') {
        page.drawLine({
          start: { x: xPt, y: yPt + 2 },
          end: { x: xPt + wPt, y: yPt + 2 },
          thickness: it.strokeWidth ?? 2,
          color: rgb(r, g, b),
        });
      } else if (it.type === 'strike') {
        page.drawLine({
          start: { x: xPt, y: yPt + hPt / 2 },
          end: { x: xPt + wPt, y: yPt + hPt / 2 },
          thickness: it.strokeWidth ?? 2,
          color: rgb(r, g, b),
        });
      } else if (it.type === 'whiteout') {
        page.drawRectangle({
          x: xPt,
          y: yPt,
          width: wPt,
          height: hPt,
          color: rgb(1, 1, 1),
        });
      } else if (it.type === 'freehand' && it.points && it.points.length > 1) {
        const sw = it.strokeWidth ?? 2.5;
        for (let k = 1; k < it.points.length; k++) {
          const p0 = it.points[k - 1];
          const p1 = it.points[k];
          page.drawLine({
            start: { x: p0.x * pw, y: ph - p0.y * ph },
            end: { x: p1.x * pw, y: ph - p1.y * ph },
            thickness: sw,
            color: rgb(r, g, b),
          });
        }
      } else if (it.type === 'note') {
        // Real PDF /Text sticky note annotation + subtle visual badge
        const annotDict = doc.context.obj({
          Type: PDFName.of('Annot'),
          Subtype: PDFName.of('Text'),
          Rect: [xPt, yPt, xPt + Math.max(22, wPt), yPt + Math.max(22, hPt)],
          Contents: PDFString.of(safeWinAnsi(it.text || 'Note')),
          Name: PDFName.of('Comment'),
          C: [1, 0.9, 0.3],
        });
        const annotRef = doc.context.register(annotDict);
        let annots = doc.context.lookup(page.node.get(PDFName.of('Annots')));
        if (!(annots instanceof PDFArray)) {
          annots = doc.context.obj([]);
          page.node.set(PDFName.of('Annots'), annots);
        }
        (annots as PDFArray).push(annotRef);
      } else if (it.type === 'link' && it.url) {
        const actionDict = doc.context.obj({
          S: PDFName.of('URI'),
          URI: PDFString.of(it.url),
        });
        const linkAnnot = doc.context.obj({
          Type: PDFName.of('Annot'),
          Subtype: PDFName.of('Link'),
          Rect: [xPt, yPt, xPt + wPt, yPt + hPt],
          Border: [0, 0, 0],
          A: actionDict,
        });
        const annotRef = doc.context.register(linkAnnot);
        let annots = doc.context.lookup(page.node.get(PDFName.of('Annots')));
        if (!(annots instanceof PDFArray)) {
          annots = doc.context.obj([]);
          page.node.set(PDFName.of('Annots'), annots);
        }
        (annots as PDFArray).push(annotRef);
      } else if (it.type === 'form-text') {
        const name = it.fieldName || `text_${idx + 1}`;
        const tf = form.createTextField(name);
        if (it.text) tf.setText(safeWinAnsi(it.text));
        tf.addToPage(page, { x: xPt, y: yPt, width: wPt, height: hPt });
      } else if (it.type === 'form-checkbox') {
        const name = it.fieldName || `check_${idx + 1}`;
        const cb = form.createCheckBox(name);
        cb.addToPage(page, {
          x: xPt,
          y: yPt,
          width: Math.max(14, wPt),
          height: Math.max(14, hPt),
        });
      } else if (it.type === 'form-dropdown') {
        const name = it.fieldName || `dropdown_${idx + 1}`;
        const dd = form.createDropdown(name);
        dd.addOptions(it.options?.length ? it.options : ['Option 1', 'Option 2']);
        dd.addToPage(page, { x: xPt, y: yPt, width: wPt, height: hPt });
      }
    }

    workingBytes = await doc.save({ useObjectStreams: true });
  }

  if (redactItems.length > 0) {
    workingBytes = await applyTrueRedactions(workingBytes, redactItems, onProgress);
  }

  return workingBytes;
}

/**
 * True redaction: renders any page containing redaction boxes at 200 DPI, paints opaque
 * black over redacted boxes, and replaces that page with the flattened raster image so
 * zero underlying text, hidden streams, or link annotations survive in redacted pages.
 */
export async function applyTrueRedactions(
  pdfBytes: Uint8Array,
  redactItems: CanvasOverlayItem[],
  onProgress?: (p: number, msg?: string) => void
): Promise<Uint8Array> {
  const byPage = new Map<number, CanvasOverlayItem[]>();
  for (const item of redactItems) {
    const arr = byPage.get(item.page) || [];
    arr.push(item);
    byPage.set(item.page, arr);
  }

  const srcDoc = await PDFDocument.load(pdfBytes);
  const outDoc = await PDFDocument.create();
  const pdfjsDoc = await loadPdfJsDocument(pdfBytes);
  const canvas = document.createElement('canvas');

  try {
    const total = srcDoc.getPageCount();
    for (let i = 0; i < total; i++) {
      const pageNum = i + 1;
      const boxes = byPage.get(pageNum);
      onProgress?.(
        50 + Math.round((i / Math.max(1, total)) * 45),
        boxes
          ? `Permanently redacting page ${pageNum}/${total}...`
          : `Copying unmodified page ${pageNum}/${total}...`
      );

      if (!boxes || boxes.length === 0) {
        const [copied] = await outDoc.copyPages(srcDoc, [i]);
        outDoc.addPage(copied);
        continue;
      }

      const origPage = srcDoc.getPage(i);
      const { width: pw, height: ph } = origPage.getSize();
      await renderPageToCanvas(pdfjsDoc, pageNum, canvas, 200 / 72);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#000000';
      for (const box of boxes) {
        ctx.fillRect(
          box.x * canvas.width,
          box.y * canvas.height,
          box.w * canvas.width,
          box.h * canvas.height
        );
      }

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))),
          'image/png'
        )
      );
      const pngBytes = new Uint8Array(await blob.arrayBuffer());
      const emb = await outDoc.embedPng(pngBytes);
      const newPage = outDoc.addPage([pw, ph]);
      newPage.drawImage(emb, { x: 0, y: 0, width: pw, height: ph });
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    await destroyPdfJsDocument(pdfjsDoc);
  }

  return outDoc.save({ useObjectStreams: true });
}

export function getPdfRectFromAnnot(
  annot: PDFDict
): [number, number, number, number] | null {
  const rect = annot.get(PDFName.of('Rect'));
  if (!(rect instanceof PDFArray) || rect.size() < 4) return null;
  const nums = [0, 1, 2, 3].map((idx) => {
    const v = rect.get(idx);
    return v instanceof PDFNumber ? v.asNumber() : 0;
  });
  return [nums[0], nums[1], nums[2], nums[3]];
}
