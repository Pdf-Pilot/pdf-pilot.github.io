import type { CategoryMeta, ToolCategory, ToolDefinition } from './types';

export const CATEGORY_META: CategoryMeta[] = [
  {
    id: 'organize',
    label: 'Organize',
    labelHi: 'व्यवस्थित करें',
    description: 'Merge, split, reorder, rotate, crop, and impose PDF pages.',
    descriptionHi: 'PDF पेजों को मर्ज, स्प्लिट, घुमाएं, क्रॉप और व्यवस्थित करें।',
    accent: 'blue',
  },
  {
    id: 'convert-from',
    label: 'Convert from PDF',
    labelHi: 'PDF से बदलें',
    description: 'Export PDFs to images, text, HTML, Markdown, DOCX, CSV, SVG, and EPUB.',
    descriptionHi: 'PDF को इमेज, टेक्स्ट, HTML, Markdown, DOCX, CSV और EPUB में बदलें।',
    accent: 'indigo',
  },
  {
    id: 'convert-to',
    label: 'Convert to PDF',
    labelHi: 'PDF में बदलें',
    description: 'Create PDFs from images, text, Markdown, HTML, CSV, EPUB, and email.',
    descriptionHi: 'इमेज, टेक्स्ट, Markdown, HTML, CSV, EPUB और ईमेल से PDF बनाएं।',
    accent: 'violet',
  },
  {
    id: 'edit',
    label: 'Edit & Annotate',
    labelHi: 'संपादन और एनोटेशन',
    description: 'Add text, signatures, stamps, redactions, forms, bookmarks, and watermarks.',
    descriptionHi: 'टेक्स्ट, हस्ताक्षर, स्टाम्प, रिडैक्शन, फ़ॉर्म और वॉटरमार्क जोड़ें।',
    accent: 'amber',
  },
  {
    id: 'security',
    label: 'Security',
    labelHi: 'सुरक्षा',
    description: 'AES-256 encryption, unlock, permissions, sanitize metadata, and checksums.',
    descriptionHi: 'AES-256 एन्क्रिप्शन, अनलॉक, अनुमतियाँ, सैनिटाइज़ और चेकसम।',
    accent: 'emerald',
  },
  {
    id: 'optimize',
    label: 'Optimize & Repair',
    labelHi: 'ऑप्टिमाइज़ और रिपेयर',
    description: 'Compress via Ghostscript, linearize, repair corrupted PDFs, and PDF/A.',
    descriptionHi: 'Ghostscript से कंप्रेस, लीनियराइज़, रिपेयर और PDF/A कन्वर्ज़न।',
    accent: 'cyan',
  },
  {
    id: 'ocr-smart',
    label: 'OCR & Smart',
    labelHi: 'OCR और स्मार्ट टूल्स',
    description: 'Offline OCR (English & Hindi), deskew, compare, TTS, QR/barcodes, and scan.',
    descriptionHi: 'ऑफ़लाइन OCR (अंग्रेजी और हिंदी), डेस्क्यू, तुलना, TTS और QR कोड।',
    accent: 'rose',
  },
  {
    id: 'utilities',
    label: 'Utilities',
    labelHi: 'यूटिलिटीज़',
    description: 'Thumbnails, PDF metadata inspector, batch processing, and size comparison.',
    descriptionHi: 'थंबनेल, PDF जानकारी, बैच प्रोसेसिंग और आकार तुलना।',
    accent: 'slate',
  },
];

const toolModules = import.meta.glob<{ toolMeta: ToolDefinition }>(
  './**/*.tool.ts',
  { eager: true }
);

const allTools: ToolDefinition[] = Object.values(toolModules)
  .map((mod) => mod.toolMeta)
  .filter(Boolean)
  .sort((a, b) => {
    const catOrder =
      CATEGORY_META.findIndex((c) => c.id === a.category) -
      CATEGORY_META.findIndex((c) => c.id === b.category);
    if (catOrder !== 0) return catOrder;
    return a.name.localeCompare(b.name);
  });

const byId = new Map<string, ToolDefinition>(allTools.map((t) => [t.id, t]));
const bySlug = new Map<string, ToolDefinition>(
  allTools.map((t) => [t.route.replace(/^\/+|\/+$/g, ''), t])
);

export function getToolSlug(tool: ToolDefinition): string {
  return tool.route.replace(/^\/+|\/+$/g, '');
}

export function getAllTools(): ToolDefinition[] {
  return allTools;
}

export function getToolById(id: string | undefined): ToolDefinition | undefined {
  if (!id) return undefined;
  return byId.get(id);
}

export function getToolBySlug(slug: string | undefined): ToolDefinition | undefined {
  if (!slug) return undefined;
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return bySlug.get(clean) ?? byId.get(clean);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return allTools.filter((t) => t.category === category);
}

export function getPopularTools(): ToolDefinition[] {
  return allTools.filter((t) => t.popular);
}

const RELATED_OVERRIDES: Record<string, string[]> = {
  merge: ['split', 'reorder-pages', 'compress-pdf', 'page-numbers'],
  split: ['merge', 'extract-pages', 'delete-pages', 'split-separator'],
  'compress-pdf': ['downsample-images', 'grayscale-pdf', 'linearize-pdf', 'merge'],
  'protect-pdf': ['unlock-pdf', 'pdf-permissions', 'sanitize-pdf', 'redact-pdf'],
  'unlock-pdf': ['protect-pdf', 'pdf-permissions', 'repair-pdf', 'pdf-info'],
  'pdf-to-jpg': ['pdf-to-png', 'pdf-to-webp', 'images-to-pdf', 'compress-pdf'],
  'images-to-pdf': ['pdf-to-jpg', 'compress-pdf', 'merge', 'ocr-pdf'],
  'ocr-pdf': ['ocr-text', 'deskew-pdf', 'crop-scan-borders', 'compress-pdf'],
  'redact-pdf': ['auto-redact-regex', 'sanitize-pdf', 'whiteout-pdf', 'flatten-pdf'],
};

export function getRelatedTools(tool: ToolDefinition, limit = 4): ToolDefinition[] {
  const overrideIds = RELATED_OVERRIDES[tool.id] || [];
  const chosen: ToolDefinition[] = [];
  for (const id of overrideIds) {
    const found = byId.get(id);
    if (found && found.id !== tool.id) chosen.push(found);
  }
  if (chosen.length < limit) {
    for (const candidate of allTools) {
      if (
        candidate.id !== tool.id &&
        candidate.category === tool.category &&
        !chosen.some((c) => c.id === candidate.id)
      ) {
        chosen.push(candidate);
      }
      if (chosen.length >= limit) break;
    }
  }
  return chosen.slice(0, limit);
}
