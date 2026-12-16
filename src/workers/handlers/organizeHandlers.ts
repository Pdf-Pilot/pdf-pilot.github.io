import { PDFDocument, PageSizes, degrees } from '@cantoo/pdf-lib';
import JSZip from 'jszip';

export type ProgressFn = (progress: number, message?: string) => void;

function toTransferBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

export async function handleOrganizeAction(
  action: string,
  payload: any,
  onProgress: ProgressFn
): Promise<{ result: unknown; transfer: Transferable[] }> {
  switch (action) {
    case 'merge': {
      const files: Array<{ name: string; bytes: ArrayBuffer }> = payload.files;
      const merged = await PDFDocument.create();
      for (let i = 0; i < files.length; i++) {
        onProgress(
          Math.round((i / Math.max(1, files.length)) * 85),
          `Merging ${files[i].name} (${i + 1}/${files.length})...`
        );
        const src = await PDFDocument.load(files[i].bytes, {
          ignoreEncryption: false,
        });
        const pages = await merged.copyPages(src, src.getPageIndices());
        for (const page of pages) merged.addPage(page);
      }
      onProgress(92, 'Saving merged PDF...');
      const saved = await merged.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: merged.getPageCount() },
        transfer: [buf],
      };
    }

    case 'extract-or-reorder': {
      // payload: { bytes: ArrayBuffer, pageIndices: number[] (0-based), rotations?: Record<number, number> }
      const src = await PDFDocument.load(payload.bytes);
      const out = await PDFDocument.create();
      const indices: number[] = payload.pageIndices;
      const rotations: Record<number, number> = payload.rotations || {};

      onProgress(20, 'Copying selected pages...');
      const copied = await out.copyPages(src, indices);
      for (let i = 0; i < copied.length; i++) {
        const page = copied[i];
        const extraRot = rotations[indices[i]] || 0;
        if (extraRot) {
          const cur = page.getRotation().angle;
          page.setRotation(degrees((cur + extraRot) % 360));
        }
        out.addPage(page);
        if (i % 10 === 0) {
          onProgress(20 + Math.round((i / Math.max(1, copied.length)) * 70));
        }
      }
      onProgress(92, 'Saving PDF...');
      const saved = await out.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: out.getPageCount() },
        transfer: [buf],
      };
    }

    case 'split': {
      // payload: { bytes: ArrayBuffer, groups: Array<{ name: string; pages: number[] (0-based) }> }
      const src = await PDFDocument.load(payload.bytes);
      const groups: Array<{ name: string; pages: number[] }> = payload.groups;
      const zip = new JSZip();
      const outputs: Array<{ name: string; pageCount: number; size: number }> = [];

      for (let g = 0; g < groups.length; g++) {
        const group = groups[g];
        if (group.pages.length === 0) continue;
        onProgress(
          Math.round((g / Math.max(1, groups.length)) * 85),
          `Creating ${group.name} (${g + 1}/${groups.length})...`
        );
        const doc = await PDFDocument.create();
        const copied = await doc.copyPages(src, group.pages);
        for (const p of copied) doc.addPage(p);
        const bytes = await doc.save({ useObjectStreams: true });
        zip.file(group.name, bytes);
        outputs.push({
          name: group.name,
          pageCount: doc.getPageCount(),
          size: bytes.byteLength,
        });
      }

      onProgress(90, 'Packaging ZIP archive...');
      const zipBytes = await zip.generateAsync({ type: 'uint8array' });
      const buf = toTransferBuffer(zipBytes);
      return {
        result: { zipBytes: buf, files: outputs },
        transfer: [buf],
      };
    }

    case 'split-by-size': {
      const src = await PDFDocument.load(payload.bytes);
      const total = src.getPageCount();
      const maxBytes: number = payload.maxBytes;
      const baseName: string = payload.baseName || 'part';
      const zip = new JSZip();
      const outputs: Array<{ name: string; pageCount: number; size: number }> = [];

      let currentDoc = await PDFDocument.create();
      let partIdx = 1;

      for (let i = 0; i < total; i++) {
        onProgress(
          Math.round((i / Math.max(1, total)) * 88),
          `Measuring page ${i + 1} of ${total}...`
        );
        const [copied] = await currentDoc.copyPages(src, [i]);
        currentDoc.addPage(copied);
        const currentBytes = await currentDoc.save({ useObjectStreams: true });

        if (currentBytes.byteLength > maxBytes && currentDoc.getPageCount() > 1) {
          // Remove last page, finalize chunk, start new chunk with page i
          currentDoc.removePage(currentDoc.getPageCount() - 1);
          const finalized = await currentDoc.save({ useObjectStreams: true });
          const name = `${baseName}_part-${String(partIdx).padStart(2, '0')}.pdf`;
          zip.file(name, finalized);
          outputs.push({
            name,
            pageCount: currentDoc.getPageCount(),
            size: finalized.byteLength,
          });
          partIdx += 1;
          currentDoc = await PDFDocument.create();
          const [nextPage] = await currentDoc.copyPages(src, [i]);
          currentDoc.addPage(nextPage);
        }
      }

      if (currentDoc.getPageCount() > 0) {
        const finalized = await currentDoc.save({ useObjectStreams: true });
        const name = `${baseName}_part-${String(partIdx).padStart(2, '0')}.pdf`;
        zip.file(name, finalized);
        outputs.push({
          name,
          pageCount: currentDoc.getPageCount(),
          size: finalized.byteLength,
        });
      }

      onProgress(92, 'Generating ZIP...');
      const zipBytes = await zip.generateAsync({ type: 'uint8array' });
      const buf = toTransferBuffer(zipBytes);
      return {
        result: { zipBytes: buf, files: outputs },
        transfer: [buf],
      };
    }

    case 'rotate': {
      // payload: { bytes, rotations: Record<number, number> (0-based page -> delta degrees) }
      const doc = await PDFDocument.load(payload.bytes);
      const rotations: Record<number, number> = payload.rotations || {};
      const total = doc.getPageCount();
      for (let i = 0; i < total; i++) {
        const delta = rotations[i] || 0;
        if (delta) {
          const page = doc.getPage(i);
          const cur = page.getRotation().angle;
          page.setRotation(degrees((((cur + delta) % 360) + 360) % 360));
        }
        if (i % 15 === 0) onProgress(Math.round((i / total) * 85));
      }
      const saved = await doc.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: total },
        transfer: [buf],
      };
    }

    case 'crop': {
      // payload: { bytes, targetIndices: number[], margins: { top, right, bottom, left } in pt }
      const doc = await PDFDocument.load(payload.bytes);
      const targets = new Set<number>(payload.targetIndices);
      const { top = 0, right = 0, bottom = 0, left = 0 } = payload.margins;
      const total = doc.getPageCount();

      for (let i = 0; i < total; i++) {
        if (!targets.has(i)) continue;
        const page = doc.getPage(i);
        const box = page.getCropBox();
        const newX = box.x + left;
        const newY = box.y + bottom;
        const newW = Math.max(20, box.width - left - right);
        const newH = Math.max(20, box.height - top - bottom);
        page.setCropBox(newX, newY, newW, newH);
        page.setMediaBox(newX, newY, newW, newH);
        if (i % 10 === 0) onProgress(Math.round((i / total) * 85));
      }

      const saved = await doc.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: total },
        transfer: [buf],
      };
    }

    case 'resize': {
      // payload: { bytes, width, height, mode: 'fit' | 'stretch' | 'center', targetIndices: number[] }
      const src = await PDFDocument.load(payload.bytes);
      const out = await PDFDocument.create();
      const total = src.getPageCount();
      const targets = new Set<number>(payload.targetIndices);
      const targetW: number = payload.width;
      const targetH: number = payload.height;
      const mode: 'fit' | 'stretch' | 'center' = payload.mode || 'fit';

      for (let i = 0; i < total; i++) {
        onProgress(Math.round((i / total) * 88), `Resizing page ${i + 1}/${total}...`);
        if (!targets.has(i)) {
          const [p] = await out.copyPages(src, [i]);
          out.addPage(p);
          continue;
        }
        const srcPage = src.getPage(i);
        const { width: srcW, height: srcH } = srcPage.getSize();
        const embedded = await out.embedPage(srcPage);
        const newPage = out.addPage([targetW, targetH]);

        if (mode === 'stretch') {
          newPage.drawPage(embedded, { x: 0, y: 0, width: targetW, height: targetH });
        } else if (mode === 'center') {
          const scale = Math.min(1, targetW / srcW, targetH / srcH);
          const drawW = srcW * scale;
          const drawH = srcH * scale;
          newPage.drawPage(embedded, {
            x: (targetW - drawW) / 2,
            y: (targetH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        } else {
          const scale = Math.min(targetW / srcW, targetH / srcH);
          const drawW = srcW * scale;
          const drawH = srcH * scale;
          newPage.drawPage(embedded, {
            x: (targetW - drawW) / 2,
            y: (targetH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const saved = await out.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: out.getPageCount() },
        transfer: [buf],
      };
    }

    case 'add-blank-pages': {
      // payload: { bytes, position: 'start' | 'end' | 'after', afterPage?: number (1-based), count: number, width?: number, height?: number }
      const doc = await PDFDocument.load(payload.bytes);
      const count = Math.max(1, Math.min(200, Number(payload.count || 1)));
      const firstSize =
        doc.getPageCount() > 0
          ? doc.getPage(0).getSize()
          : { width: PageSizes.A4[0], height: PageSizes.A4[1] };
      const w = payload.width || firstSize.width;
      const h = payload.height || firstSize.height;

      let insertIdx = doc.getPageCount();
      if (payload.position === 'start') insertIdx = 0;
      else if (payload.position === 'after') {
        insertIdx = Math.max(0, Math.min(doc.getPageCount(), Number(payload.afterPage || 1)));
      }

      for (let i = 0; i < count; i++) {
        doc.insertPage(insertIdx + i, [w, h]);
      }

      const saved = await doc.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: doc.getPageCount() },
        transfer: [buf],
      };
    }

    case 'interleave': {
      // payload: { oddBytes, evenBytes, reverseSecond: boolean }
      const oddDoc = await PDFDocument.load(payload.oddBytes);
      const evenDoc = await PDFDocument.load(payload.evenBytes);
      const out = await PDFDocument.create();

      const oddIndices = oddDoc.getPageIndices();
      let evenIndices = evenDoc.getPageIndices();
      if (payload.reverseSecond) {
        evenIndices = [...evenIndices].reverse();
      }

      const oddPages = await out.copyPages(oddDoc, oddIndices);
      const evenPages = await out.copyPages(evenDoc, evenIndices);
      const maxLen = Math.max(oddPages.length, evenPages.length);

      for (let i = 0; i < maxLen; i++) {
        if (i < oddPages.length) out.addPage(oddPages[i]);
        if (i < evenPages.length) out.addPage(evenPages[i]);
        if (i % 10 === 0) onProgress(Math.round((i / maxLen) * 85));
      }

      const saved = await out.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: out.getPageCount() },
        transfer: [buf],
      };
    }

    case 'nup': {
      // payload: { bytes, cols, rows, sheetWidth, sheetHeight, margin, drawBorder }
      const src = await PDFDocument.load(payload.bytes);
      const out = await PDFDocument.create();
      const cols = Math.max(1, Number(payload.cols || 2));
      const rows = Math.max(1, Number(payload.rows || 2));
      const perSheet = cols * rows;
      const sheetW = Number(payload.sheetWidth || PageSizes.A4[1]);
      const sheetH = Number(payload.sheetHeight || PageSizes.A4[0]);
      const margin = Number(payload.margin ?? 18);
      const gap = 8;

      const total = src.getPageCount();
      const cellW = (sheetW - margin * 2 - gap * (cols - 1)) / cols;
      const cellH = (sheetH - margin * 2 - gap * (rows - 1)) / rows;

      for (let i = 0; i < total; i += perSheet) {
        onProgress(
          Math.round((i / total) * 90),
          `Building sheet ${Math.floor(i / perSheet) + 1}...`
        );
        const sheet = out.addPage([sheetW, sheetH]);
        for (let slot = 0; slot < perSheet && i + slot < total; slot++) {
          const srcPage = src.getPage(i + slot);
          const { width: pw, height: ph } = srcPage.getSize();
          const embedded = await out.embedPage(srcPage);
          const col = slot % cols;
          const row = Math.floor(slot / cols);
          const boxX = margin + col * (cellW + gap);
          const boxY = sheetH - margin - (row + 1) * cellH - row * gap;

          const scale = Math.min(cellW / pw, cellH / ph);
          const drawW = pw * scale;
          const drawH = ph * scale;
          sheet.drawPage(embedded, {
            x: boxX + (cellW - drawW) / 2,
            y: boxY + (cellH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const saved = await out.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: out.getPageCount() },
        transfer: [buf],
      };
    }

    case 'booklet': {
      // Saddle-stitch 2-up booklet imposition padded to multiple of 4
      const src = await PDFDocument.load(payload.bytes);
      const out = await PDFDocument.create();
      const n = src.getPageCount();
      const totalSlots = Math.ceil(n / 4) * 4;
      const sheetW = Number(payload.sheetWidth || PageSizes.A4[1]);
      const sheetH = Number(payload.sheetHeight || PageSizes.A4[0]);
      const halfW = sheetW / 2;

      const embeddedCache = new Map<number, Awaited<ReturnType<PDFDocument['embedPage']>>>();
      const getEmbedded = async (idx: number) => {
        if (idx >= n) return null;
        let e = embeddedCache.get(idx);
        if (!e) {
          e = await out.embedPage(src.getPage(idx));
          embeddedCache.set(idx, e);
        }
        return e;
      };

      const drawSlot = async (
        sheet: ReturnType<PDFDocument['addPage']>,
        pageIdx: number,
        xOffset: number
      ) => {
        const emb = await getEmbedded(pageIdx);
        if (!emb) return;
        const { width: pw, height: ph } = src.getPage(pageIdx).getSize();
        const scale = Math.min(halfW / pw, sheetH / ph);
        const w = pw * scale;
        const h = ph * scale;
        sheet.drawPage(emb, {
          x: xOffset + (halfW - w) / 2,
          y: (sheetH - h) / 2,
          width: w,
          height: h,
        });
      };

      let left = 0;
      let right = totalSlots - 1;
      let sheetNum = 0;
      while (left < right) {
        onProgress(
          Math.round((sheetNum / Math.max(1, totalSlots / 2)) * 88),
          `Imposing booklet sheet ${sheetNum + 1}...`
        );
        // Front of sheet: [right, left]
        const front = out.addPage([sheetW, sheetH]);
        await drawSlot(front, right, 0);
        await drawSlot(front, left, halfW);
        // Back of sheet: [left+1, right-1]
        const back = out.addPage([sheetW, sheetH]);
        await drawSlot(back, left + 1, 0);
        await drawSlot(back, right - 1, halfW);
        left += 2;
        right -= 2;
        sheetNum += 2;
      }

      const saved = await out.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: out.getPageCount(), paddedSlots: totalSlots },
        transfer: [buf],
      };
    }

    case 'split-halves': {
      // payload: { bytes, direction: 'vertical' | 'horizontal' }
      const src = await PDFDocument.load(payload.bytes);
      const out = await PDFDocument.create();
      const dir: 'vertical' | 'horizontal' = payload.direction || 'vertical';
      const total = src.getPageCount();

      for (let i = 0; i < total; i++) {
        onProgress(Math.round((i / total) * 88), `Splitting page ${i + 1}/${total}...`);
        const [firstHalf, secondHalf] = await out.copyPages(src, [i, i]);
        const box = firstHalf.getCropBox();
        if (dir === 'vertical') {
          const halfW = box.width / 2;
          firstHalf.setCropBox(box.x, box.y, halfW, box.height);
          firstHalf.setMediaBox(box.x, box.y, halfW, box.height);
          secondHalf.setCropBox(box.x + halfW, box.y, halfW, box.height);
          secondHalf.setMediaBox(box.x + halfW, box.y, halfW, box.height);
        } else {
          const halfH = box.height / 2;
          // Top half first in reading order, then bottom half
          firstHalf.setCropBox(box.x, box.y + halfH, box.width, halfH);
          firstHalf.setMediaBox(box.x, box.y + halfH, box.width, halfH);
          secondHalf.setCropBox(box.x, box.y, box.width, halfH);
          secondHalf.setMediaBox(box.x, box.y, box.width, halfH);
        }
        out.addPage(firstHalf);
        out.addPage(secondHalf);
      }

      const saved = await out.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: out.getPageCount() },
        transfer: [buf],
      };
    }

    case 'overlay': {
      // payload: { baseBytes, overlayBytes, repeatFirst: boolean, opacity: number }
      const baseDoc = await PDFDocument.load(payload.baseBytes);
      const overlayDoc = await PDFDocument.load(payload.overlayBytes);
      const total = baseDoc.getPageCount();
      const overlayCount = overlayDoc.getPageCount();
      const repeatFirst = Boolean(payload.repeatFirst);
      const opacity = Number(payload.opacity ?? 1);

      let cachedFirstOverlay: Awaited<ReturnType<PDFDocument['embedPage']>> | null = null;
      if (repeatFirst && overlayCount > 0) {
        cachedFirstOverlay = await baseDoc.embedPage(overlayDoc.getPage(0));
      }

      for (let i = 0; i < total; i++) {
        onProgress(Math.round((i / total) * 88), `Overlaying page ${i + 1}/${total}...`);
        const basePage = baseDoc.getPage(i);
        const { width, height } = basePage.getSize();
        const emb = repeatFirst
          ? cachedFirstOverlay
          : i < overlayCount
            ? await baseDoc.embedPage(overlayDoc.getPage(i))
            : null;
        if (!emb) continue;
        basePage.drawPage(emb, {
          x: 0,
          y: 0,
          width,
          height,
          opacity,
        });
      }

      const saved = await baseDoc.save({ useObjectStreams: true });
      const buf = toTransferBuffer(saved);
      return {
        result: { bytes: buf, pageCount: total },
        transfer: [buf],
      };
    }

    default:
      throw new Error(`Unknown organize action: ${action}`);
  }
}
