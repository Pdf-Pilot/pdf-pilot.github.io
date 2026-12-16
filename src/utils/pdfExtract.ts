import JSZip from 'jszip';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export interface ExtractedTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  fontName: string;
}

export interface ExtractedLine {
  y: number;
  fontSize: number;
  text: string;
  items: ExtractedTextItem[];
}

export interface ExtractedPageContent {
  pageNumber: number;
  width: number;
  height: number;
  text: string;
  lines: ExtractedLine[];
  items: ExtractedTextItem[];
}

export async function extractDocumentContent(
  doc: PDFDocumentProxy,
  pageNumbers?: number[],
  onProgress?: (progress: number, msg?: string) => void
): Promise<ExtractedPageContent[]> {
  const targets =
    pageNumbers && pageNumbers.length > 0
      ? pageNumbers
      : Array.from({ length: doc.numPages }, (_, i) => i + 1);

  const results: ExtractedPageContent[] = [];

  for (let i = 0; i < targets.length; i++) {
    const p = targets[i];
    onProgress?.(
      Math.round((i / Math.max(1, targets.length)) * 90),
      `Extracting text from page ${p}...`
    );
    const page = await doc.getPage(p);
    try {
      const vp = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const items: ExtractedTextItem[] = [];

      for (const raw of content.items) {
        if (!('str' in raw) || !raw.str) continue;
        const tr = raw.transform || [12, 0, 0, 12, 0, 0];
        const fontSize = Math.max(
          6,
          Math.round(Math.hypot(tr[0], tr[1]) * 10) / 10
        );
        items.push({
          str: raw.str,
          x: tr[4],
          y: tr[5],
          width: raw.width || 0,
          fontSize,
          fontName: raw.fontName || '',
        });
      }

      // Group items into visual lines by Y proximity
      const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
      const lines: ExtractedLine[] = [];
      for (const item of sorted) {
        const tolerance = Math.max(3, item.fontSize * 0.45);
        const existing = lines.find((l) => Math.abs(l.y - item.y) <= tolerance);
        if (existing) {
          existing.items.push(item);
        } else {
          lines.push({
            y: item.y,
            fontSize: item.fontSize,
            text: '',
            items: [item],
          });
        }
      }

      for (const line of lines) {
        line.items.sort((a, b) => a.x - b.x);
        let built = '';
        let prevEnd = -Infinity;
        for (const it of line.items) {
          if (built && it.x - prevEnd > Math.max(2, it.fontSize * 0.22)) {
            built += ' ';
          }
          built += it.str;
          prevEnd = it.x + it.width;
        }
        line.text = built.replace(/\s+/g, ' ').trim();
        const maxSize = Math.max(...line.items.map((it) => it.fontSize));
        line.fontSize = maxSize;
      }

      const nonEmptyLines = lines.filter((l) => l.text.length > 0);
      results.push({
        pageNumber: p,
        width: vp.width,
        height: vp.height,
        lines: nonEmptyLines,
        items,
        text: nonEmptyLines.map((l) => l.text).join('\n'),
      });
    } finally {
      page.cleanup();
    }
  }

  return results;
}

export function extractCsvRowsFromPage(page: ExtractedPageContent): string[][] {
  if (page.lines.length === 0) return [];
  // Detect column boundaries from X positions across lines
  const rows: string[][] = [];
  for (const line of page.lines) {
    const cells: string[] = [];
    let current = '';
    let prevEnd = -Infinity;
    for (const item of line.items) {
      const gap = item.x - prevEnd;
      if (current && gap > Math.max(12, item.fontSize * 1.1)) {
        cells.push(current.trim());
        current = item.str;
      } else {
        if (current && gap > Math.max(1.5, item.fontSize * 0.2)) {
          current += ' ';
        }
        current += item.str;
      }
      prevEnd = item.x + item.width;
    }
    if (current.trim()) cells.push(current.trim());
    if (cells.length > 0) rows.push(cells);
  }
  return rows;
}

export function escapeCsvCell(val: string): string {
  if (/[",\n\r]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function buildEpubArchive(
  title: string,
  chapters: Array<{ title: string; paragraphs: string[] }>
): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  const manifestItems: string[] = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
  ];
  const spineItems: string[] = [];
  const navLinks: string[] = [];

  chapters.forEach((ch, idx) => {
    const id = `ch${idx + 1}`;
    const filename = `${id}.xhtml`;
    manifestItems.push(
      `<item id="${id}" href="${filename}" media-type="application/xhtml+xml"/>`
    );
    spineItems.push(`<itemref idref="${id}"/>`);
    navLinks.push(
      `<li><a href="${filename}">${escapeXml(ch.title)}</a></li>`
    );

    const body = ch.paragraphs
      .filter((p) => p.trim().length > 0)
      .map((p) => `<p>${escapeXml(p)}</p>`)
      .join('\n    ');

    zip.file(
      `OEBPS/${filename}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${escapeXml(ch.title)}</title>
  <meta charset="utf-8"/>
</head>
<body>
  <h1>${escapeXml(ch.title)}</h1>
  ${body || '<p></p>'}
</body>
</html>`
    );
  });

  zip.file(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>Table of Contents</title><meta charset="utf-8"/></head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>
      ${navLinks.join('\n      ')}
    </ol>
  </nav>
</body>
</html>`
  );

  const uid = `urn:uuid:${Date.now()}`;
  const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${uid}</dc:identifier>
    <dc:title>${escapeXml(title)}</dc:title>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine>
    ${spineItems.join('\n    ')}
  </spine>
</package>`
  );

  return zip.generateAsync({ type: 'uint8array', mimeType: 'application/epub+zip' });
}
