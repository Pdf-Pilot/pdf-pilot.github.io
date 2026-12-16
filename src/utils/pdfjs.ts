import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { resolveAssetUrl } from './assets';

let workerConfigured = false;

export function getPdfJs() {
  if (!workerConfigured) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = resolveAssetUrl(
      'engines/pdfjs/pdf.worker.min.mjs'
    );
    workerConfigured = true;
  }
  return pdfjsLib;
}

export async function loadPdfJsDocument(
  data: Uint8Array | ArrayBuffer,
  password?: string
): Promise<PDFDocumentProxy> {
  const lib = getPdfJs();
  // Always clone bytes before passing to pdfjs because worker transfer detaches the underlying buffer.
  const source =
    data instanceof Uint8Array
      ? data.slice()
      : new Uint8Array(data.slice(0));
  const task = lib.getDocument({
    data: source,
    password,
    useSystemFonts: true,
  });
  return task.promise;
}

export async function destroyPdfJsDocument(
  doc: PDFDocumentProxy | null | undefined
): Promise<void> {
  if (!doc) return;
  try {
    await doc.cleanup(false);
  } catch {
    // ignore
  }
  try {
    await doc.loadingTask.destroy();
  } catch {
    // ignore
  }
}

export async function renderPageToCanvas(
  doc: PDFDocumentProxy,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  scale = 1
): Promise<{ width: number; height: number }> {
  const page = await doc.getPage(pageNumber);
  try {
    const viewport = page.getViewport({ scale });
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    return { width: canvas.width, height: canvas.height };
  } finally {
    page.cleanup();
  }
}

export async function renderPageToDataUrl(
  doc: PDFDocumentProxy,
  pageNumber: number,
  options: { scale?: number; mimeType?: string; quality?: number } = {}
): Promise<{ dataUrl: string; width: number; height: number }> {
  const canvas = document.createElement('canvas');
  try {
    const { width, height } = await renderPageToCanvas(
      doc,
      pageNumber,
      canvas,
      options.scale ?? 0.4
    );
    const dataUrl = canvas.toDataURL(
      options.mimeType ?? 'image/jpeg',
      options.quality ?? 0.78
    );
    return { dataUrl, width, height };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
