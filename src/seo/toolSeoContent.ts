import type { ToolCategory, ToolDefinition, ToolEngine } from '../tools/types';
import { getToolSlug } from '../tools/registry';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolSeoContent {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  primaryKeyword: string;
  howToSteps: Array<{ title: string; detail: string }>;
  features: string[];
  whyUseParagraphs: string[];
  faqs: ToolFaq[];
}

const ENGINE_EXPLANATIONS: Record<ToolEngine, string> = {
  'pdf-lib':
    'Powered by @cantoo/pdf-lib inside a dedicated Web Worker, structural edits modify page trees, dictionaries, and streams directly in your device memory without rasterizing vector text or sending bytes to any server.',
  pdfjs:
    'Driven by Mozilla PDF.js in a background worker, pages are parsed and rendered sequentially page-by-page using HTML5 Canvas so even large documents stay responsive without server round-trips.',
  'qpdf-wasm':
    'Backed by QPDF compiled to single-threaded WebAssembly (MEMFS), cryptographic operations and structural repairs match desktop QPDF behavior 100% locally in your browser.',
  'ghostscript-wasm':
    'Powered by Ghostscript 10 compiled to WebAssembly, PDF streams, color spaces, and embedded images are re-encoded locally on your CPU with zero cloud queues or upload caps.',
  tesseract:
    'Uses Tesseract.js WebAssembly OCR locally in your browser; trained language packs are fetched once per language and cached in IndexedDB for offline reuse.',
  browser:
    'Uses native Web Platform APIs (Web Crypto, SpeechSynthesis, or MediaDevices) directly inside your browser tab with zero external servers.',
  unavailable:
    'Honest offline disclosure: native Office layout engines cannot run reliably in a static browser sandbox without a server, so this page explains safe local desktop alternatives instead of faking results.',
};

const CATEGORY_CONTEXT: Record<
  ToolCategory,
  {
    step2: string;
    step4: string;
    useCase: string;
    faqQ: string;
    faqA: string;
  }
> = {
  organize: {
    step2:
      'Pick your target pages, layout grid, rotation angle, or split rule using the visual thumbnails and page range selector.',
    step4:
      'Review the updated page count in the output summary and save the newly organized PDF straight to your device.',
    useCase:
      'Restructuring multi-page packets—such as combining tax receipts, removing cover sheets, reordering scanned assignments, or preparing booklet prints—normally exposes private documents on cloud servers. Keeping page manipulation inside a local browser worker guarantees confidentiality.',
    faqQ: 'Does reorganizing pages alter fonts or vector sharpness?',
    faqA:
      'No. Structural page operations copy existing PDF page objects directly without rasterizing text or vector graphics.',
  },
  'convert-from': {
    step2:
      'Select output parameters such as image DPI, quality percentage, or page selection before starting extraction.',
    step4:
      'Preview the extracted text, tables, or images on screen and download individual files or a bundled ZIP archive.',
    useCase:
      'Extracting reusable assets, tables, or readable text from PDFs is essential for reports, research notes, and web publishing. Running extraction locally avoids uploading proprietary invoices, legal exhibits, or manuscripts to remote conversion queues.',
    faqQ: 'Are extracted images, text, or ZIP archives stored anywhere online?',
    faqA:
      'No. Every output file is generated in memory via Blob URLs on your device and cleared automatically when you close the tab.',
  },
  'convert-to': {
    step2:
      'Arrange your input files, choose page size (A4 or Letter) and margins, or paste local text/markup content without external URLs.',
    step4:
      'Download the newly generated PDF and open it immediately in Chrome, Edge, Firefox, or any desktop PDF reader.',
    useCase:
      'Creating clean, universally readable PDFs from photos, Markdown notes, CSV tables, or local emails ensures consistent formatting across portals and devices—especially when submitting documents to employers, universities, or government websites.',
    faqQ: 'Does this converter fetch remote fonts or external images over the internet?',
    faqA:
      'No. Conversion runs 100% locally and blocks external URLs in HTML/email inputs so zero third-party network requests occur.',
  },
  edit: {
    step2:
      'Use the interactive page canvas or form controls to position text, signatures, stamps, redaction boxes, or metadata updates.',
    step4:
      'Click Apply to commit edits into the PDF structure and download the updated file immediately.',
    useCase:
      'Signing agreements, numbering legal exhibits, filling forms, or permanently redacting sensitive personal data requires complete trust. Local browser editing ensures no third party ever sees unredacted originals or handwritten signatures.',
    faqQ: 'Are edits and redactions saved permanently in the downloaded PDF?',
    faqA:
      'Yes. Annotations, form values, and metadata are written into the PDF document, while true redaction flattens redacted pages so underlying text cannot be copied.',
  },
  security: {
    step2:
      'Enter encryption passwords, configure print/copy/edit permissions, or choose sanitization and verification options.',
    step4:
      'Verify the protected, unlocked, sanitized, or hashed result and save your file locally.',
    useCase:
      'Uploading an unencrypted PDF just to add a password—or typing your bank/Aadhaar PDF password into a remote server—defeats the entire purpose of security. Running QPDF WebAssembly and Web Crypto locally guarantees your passwords and keys never leave your browser.',
    faqQ: 'Is my PDF password ever transmitted over the network?',
    faqA:
      'Never. Passwords stay strictly inside your browser tab memory and are passed directly to the local QPDF WebAssembly worker.',
  },
  optimize: {
    step2:
      'Choose a compression preset, target file size in KB, color mode, or image resolution matching your portal or archival goal.',
    step4:
      'Compare the before-and-after file size metrics and download the optimized PDF.',
    useCase:
      'Oversized PDFs from scanners and phone cameras frequently fail portal upload limits or slow down email sharing. Local Ghostscript and QPDF WebAssembly optimization shrinks files dramatically while respecting strict privacy.',
    faqQ: 'Does optimization degrade printable text clarity?',
    faqA:
      'Ghostscript downsamples embedded raster images while preserving vector text and fonts at crisp resolution unless you choose full page rasterization.',
  },
  'ocr-smart': {
    step2:
      'Select the document language (such as English, Hindi, or English + Hindi), camera input, or comparison file.',
    step4:
      'Inspect recognized text, searchable PDF output, statistics, or QR/diff results and download locally.',
    useCase:
      'Making scanned books, Hindi/English certificates, and photographed notes searchable or accessible shouldn’t require cloud AI subscriptions. Local Tesseract OCR, projection-profile deskewing, and browser speech synthesis run privately on your own hardware.',
    faqQ: 'Does OCR work in Hindi and English without a server?',
    faqA:
      'Yes. Tesseract.js downloads the chosen language model once (e.g., eng or hin) and caches it in your browser so future OCR runs work offline.',
  },
  utilities: {
    step2:
      'Queue one or multiple PDFs, pick a batch action or local preset, and review detected page properties.',
    step4:
      'Download your ZIP batch bundle, size comparison, or inspected document metadata locally.',
    useCase:
      'Batch-processing dozens of PDFs, verifying PDF/UA tagged status, or benchmarking file sizes across revisions saves hours of manual desktop work—without exposing client folders to cloud batch processors.',
    faqQ: 'Are batch files or file contents saved in browser storage?',
    faqA:
      'No. Only lightweight recent file names and user-created presets are stored locally; file bytes are never persisted.',
  },
};

const CURATED_OVERRIDES: Partial<Record<string, Partial<ToolSeoContent>>> = {
  merge: {
    seoTitle: 'Merge PDF Files Online Free – No Upload | PDF Pilot',
    metaDescription:
      'Combine multiple PDF files into one ordered document with zero file size limits. 100% private, runs in your browser offline on phone or PC.',
    h1: 'Merge PDF Files Online Free – No Upload',
    primaryKeyword: 'merge pdf',
    whyUseParagraphs: [
      'Combining invoices, scanned certificates, job applications, or study notes usually forces you to upload confidential documents to third-party servers. PDF Pilot merges PDF files completely inside your browser memory so bank statements, Aadhaar copies, and contracts never cross the network.',
      'Unlike cloud combiners that impose daily file limits or watermark outputs, our Web Worker pipeline processes unlimited merges locally and preserves vector text, hyperlinks, and crisp page dimensions across every combined file.',
    ],
    faqs: [
      {
        question: 'Can I merge PDFs without uploading them to a server?',
        answer:
          'Yes. PDF Pilot uses @cantoo/pdf-lib inside a local Web Worker. Your selected PDFs are read directly from your device memory and combined into a single download without any network upload.',
      },
      {
        question: 'Is there a limit on how many PDF files I can combine?',
        answer:
          'There are no artificial file count or daily usage limits. Performance depends only on your device RAM, and files above 35 MB show a memory-safety notice.',
      },
      {
        question: 'Will merging reduce text clarity or vector quality?',
        answer:
          'No. Pages are copied structurally rather than re-rendered as images, so fonts, vector graphics, and selectable text remain identical to the originals.',
      },
      {
        question: 'Can I change the order of PDFs before merging?',
        answer:
          'Yes. Use the Up and Down buttons next to each queued PDF to arrange the exact document order before clicking Merge.',
      },
      {
        question: 'Does Merge PDF work offline on mobile and desktop?',
        answer:
          'Yes. Once PDF Pilot loads once, the Progressive Web App caches the tool so you can combine PDFs offline on Android, Windows, macOS, and Linux.',
      },
    ],
  },
  'compress-pdf': {
    seoTitle: 'Compress PDF Files Online Free – No Upload | PDF Pilot',
    metaDescription:
      'Reduce PDF file size locally using Ghostscript presets or target KB portal limits. 100% private, runs in your browser offline without signup.',
    h1: 'Compress PDF Online Free – Reduce File Size Locally',
    primaryKeyword: 'compress pdf',
    whyUseParagraphs: [
      'Government portals, university admission forms, and email attachments frequently reject PDFs over 100 KB, 200 KB, or 1 MB. PDF Pilot runs full Ghostscript 10 compiled to WebAssembly directly in your browser to downsample bloated images, deduplicate streams, and subset fonts without uploading sensitive files.',
      'Choose Screen (72 DPI), eBook (150 DPI), Printer (300 DPI), Custom DPI, or automated Target Size mode (such as 100 KB or 200 KB) and inspect exact before-and-after byte savings immediately.',
    ],
    faqs: [
      {
        question: 'How much can Ghostscript WebAssembly shrink a PDF?',
        answer:
          'Scanned and image-heavy PDFs commonly shrink by 50% to 85% at eBook (150 DPI) or Screen (72 DPI) presets while keeping text legible.',
      },
      {
        question: 'Can I compress a PDF to under 100KB or 200KB for exam portals?',
        answer:
          'Yes. Select Target File Size mode or lower the Custom DPI slider to automatically step down image resolution until your document meets strict portal limits.',
      },
      {
        question: 'Are my documents uploaded to Ghostscript servers?',
        answer:
          'Never. Ghostscript runs locally in an isolated browser Web Worker using an in-memory virtual filesystem, so your files never leave your device.',
      },
      {
        question: 'Which preset should I choose for resumes and official forms?',
        answer:
          'Start with eBook (150 DPI) for sharp text and compact size. Use Screen (72 DPI) when portals enforce strict limits under 200 KB.',
      },
    ],
  },
  split: {
    seoTitle: 'Split PDF Files Online Free – No Upload | PDF Pilot',
    metaDescription:
      'Split any PDF by page ranges, every N pages, bookmarks, or target file size. 100% private, runs in your browser with instant ZIP download.',
    h1: 'Split PDF Online Free by Ranges, Chapters, or Size',
    primaryKeyword: 'split pdf',
  },
  'protect-pdf': {
    seoTitle: 'Protect PDF Password Online Free – Safe | PDF Pilot',
    metaDescription:
      'Encrypt sensitive PDF files with real AES-256 passwords via QPDF WebAssembly. 100% private, runs in your browser with zero server uploads.',
    h1: 'Password Protect PDF (AES-256) Online Free',
    primaryKeyword: 'protect pdf with password',
  },
  'unlock-pdf': {
    seoTitle: 'Unlock PDF Files Online Free – No Upload | PDF Pilot',
    metaDescription:
      'Unlock password-protected PDFs and remove print or copy limits safely on device. 100% private, runs in your browser via QPDF WebAssembly.',
    h1: 'Unlock PDF Online Free – Remove PDF Password',
    primaryKeyword: 'unlock pdf',
  },
  'ocr-pdf': {
    seoTitle: 'OCR PDF Online Free – English and Hindi | PDF Pilot',
    metaDescription:
      'Turn scanned PDFs into searchable text PDFs in English, Hindi, and more languages. 100% private, runs in your browser using Tesseract OCR.',
    h1: 'OCR PDF to Searchable Text Online Free (English & Hindi)',
    primaryKeyword: 'ocr pdf online',
  },
};

function escLen(s: string): number {
  return s.replace(/&/g, '&amp;').length;
}

function fitTitle(rawName: string): string {
  const safeName = rawName.replace(/\s*&\s*/g, ' and ').replace(/\s*→\s*/g, ' to ').replace(/\s+/g, ' ').trim();
  const shortName = safeName
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/^(Add and Edit|Extract Embedded|Reduce to|Convert to)\s+/i, (m) =>
      m.toLowerCase().includes('reduce to') ? '' : m
    )
    .trim();

  const hasPdf = /\bpdf\b/i.test(safeName);
  const candidates = [
    `${safeName} Online Free – No Upload | PDF Pilot`,
    `${shortName} Online Free – No Upload | PDF Pilot`,
    hasPdf
      ? `${safeName} Tool Online Free – No Upload | PDF Pilot`
      : `${safeName} PDF Online Free – No Upload | PDF Pilot`,
    `${safeName} Files Online Free – No Upload | PDF Pilot`,
    `${shortName} Tool Online Free – No Upload | PDF Pilot`,
    `${safeName} Online Free | PDF Pilot`,
    `${shortName} Online Free | PDF Pilot`,
    hasPdf
      ? `${shortName} Tool Online Free | PDF Pilot`
      : `${shortName} PDF Online Free | PDF Pilot`,
    `${safeName} Free – No Upload | PDF Pilot`,
    `${shortName} Free – No Upload | PDF Pilot`,
    `${safeName} Free Tool | PDF Pilot`,
    `${shortName} Free Tool | PDF Pilot`,
    `${shortName} PDF Free Tool | PDF Pilot`,
    `${shortName} Online Free Tool | PDF Pilot`,
    `${shortName.slice(0, 28).trim()} Free Online Tool | PDF Pilot`,
  ];

  for (const c of candidates) {
    const l = escLen(c);
    if (l >= 50 && l <= 60) return c;
  }
  const best = candidates.find((c) => escLen(c) <= 60) ?? candidates[candidates.length - 1];
  if (escLen(best) > 60) {
    return `${shortName.slice(0, 32).replace(/\s+\S*$/, '')} Online Free | PDF Pilot`;
  }
  return best;
}

function fitDescription(raw: string): string {
  const marker = '100% private, runs in your browser.';
  const clean = raw.replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
  if (clean.includes('100% private, runs in your browser') && clean.length >= 140 && clean.length <= 160) {
    return clean;
  }
  const suffixOptions = [
    ` ${marker}`,
    ` No signup needed. ${marker}`,
    ` Free offline tool with no watermarks. ${marker}`,
    ` Free, no signup or file size gate. ${marker}`,
    ` Works fast on mobile and desktop with zero upload. ${marker}`,
  ];
  for (const suffix of suffixOptions) {
    const combined = `${clean}.${suffix}`;
    if (combined.length >= 140 && combined.length <= 160) return combined;
  }
  const room = 160 - marker.length - 2;
  const trimmedBase = `${clean} with zero uploads or limits`.slice(0, room).replace(/\s+\S*$/, '');
  const result = `${trimmedBase}. ${marker}`;
  if (result.length >= 140 && result.length <= 160) return result;
  const padded = `${clean}. No signup, no watermarks, free offline tool. ${marker}`;
  return padded.slice(0, 160);
}

export function getToolSeoContent(tool: ToolDefinition): ToolSeoContent {
  const override = CURATED_OVERRIDES[tool.id] || {};
  const slug = getToolSlug(tool);
  const catCtx = CATEGORY_CONTEXT[tool.category];
  const engineNote = ENGINE_EXPLANATIONS[tool.engine];
  const keywordsList = (tool.keywords ?? []).slice(0, 3).join(', ');

  const defaultTitle = fitTitle(tool.name);
  const defaultDesc = fitDescription(tool.description);

  const howToSteps = override.howToSteps ?? [
    {
      title: `Open your file in ${tool.name}`,
      detail: `Drop your file into ${tool.name} or browse from phone or computer. Files stay inside browser memory with zero upload.`,
    },
    {
      title: `Configure ${tool.name} options`,
      detail: catCtx.step2,
    },
    {
      title: `Run ${tool.engine.toUpperCase()} worker`,
      detail: `Process the document in a local background worker with progress tracking and cancel support.`,
    },
    {
      title: 'Download result locally',
      detail: catCtx.step4,
    },
  ];

  const features = override.features ?? [
    `${tool.name}: ${tool.description}`,
    tool.unavailableOffline
      ? 'Honest "Not available offline" disclosure instead of fragile conversion.'
      : tool.offlineReady
        ? 'Offline-capable PWA execution on Chrome, Edge, and Firefox.'
        : 'Caches OCR language models locally in IndexedDB after first load.',
    `Powered by ${tool.engine.toUpperCase()} inside isolated Web Workers.`,
    keywordsList
      ? `Supports ${keywordsList} without account signup or watermarks.`
      : 'Free unlimited usage with zero watermarks or tracking.',
  ];

  const whyUseParagraphs = override.whyUseParagraphs ?? [
    `${tool.description} ${catCtx.useCase}`,
    `${engineNote} On ${tool.name}, work stays inside your device across Windows, macOS, Linux, and Android.`,
  ];

  const faqs: ToolFaq[] = override.faqs ?? [
    {
      question: `Is ${tool.name} free and safe for confidential files?`,
      answer: `Yes. ${tool.name} is completely free without watermarks, and every byte stays inside your browser.`,
    },
    {
      question: `How does ${tool.name} work without a server?`,
      answer: engineNote,
    },
    {
      question: catCtx.faqQ,
      answer: catCtx.faqA,
    },
    {
      question: `Can I use ${tool.name} offline or on Android?`,
      answer: tool.unavailableOffline
        ? 'This conversion cannot run reliably offline in a browser because native Office layout engines are required.'
        : 'Yes. PDF Pilot installs as a PWA and works offline across desktop and mobile browsers.',
    },
  ];

  const chosenTitle =
    override.seoTitle && escLen(override.seoTitle) >= 50 && escLen(override.seoTitle) <= 60
      ? override.seoTitle
      : defaultTitle;

  return {
    seoTitle: chosenTitle,
    metaDescription: fitDescription(override.metaDescription ?? defaultDesc),
    h1: override.h1 ?? `${tool.name} Online Free`,
    lead: tool.description,
    primaryKeyword: override.primaryKeyword ?? slug.replace(/-/g, ' '),
    howToSteps,
    features,
    whyUseParagraphs,
    faqs,
  };
}
