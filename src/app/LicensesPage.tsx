import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Scale } from 'lucide-react';
import { SeoHead } from './SeoHead';

const LIBRARIES = [
  {
    name: 'Ghostscript (@wasm-zoo/ghostscript, Ghostscript 10.08.1)',
    license: 'AGPL-3.0-or-later (Wrapper: MIT)',
    purpose:
      'PDF compression, grayscale conversion, PDF/A & PDF/X conversion, transparency flattening, image downsampling.',
    source: 'https://github.com/ArtifexSoftware/ghostpdl',
    wrapper: 'https://github.com/ttomohisa/wasm-zoo',
    note: 'Because Ghostscript is licensed under AGPL-3.0-or-later, this entire application is distributed under AGPL-3.0-or-later.',
  },
  {
    name: 'QPDF (@wasm-zoo/qpdf, QPDF 12.4.3)',
    license: 'Apache-2.0 (Wrapper: MIT)',
    purpose:
      'AES-256 PDF password protection, decryption/unlocking, permission restrictions, linearization (fast web view), and repair.',
    source: 'https://github.com/qpdf/qpdf',
    wrapper: 'https://github.com/ttomohisa/wasm-zoo',
  },
  {
    name: 'PDF.js (pdfjs-dist)',
    license: 'Apache-2.0',
    purpose:
      'Client-side PDF rendering, page thumbnails, viewer, text/link/font extraction, and image conversion.',
    source: 'https://github.com/mozilla/pdf.js',
  },
  {
    name: '@cantoo/pdf-lib',
    license: 'MIT',
    purpose:
      'PDF structural edits: merging, splitting, rotating, cropping, watermarks, page numbers, forms, metadata, and annotations.',
    source: 'https://github.com/Cantoo-scribe/pdf-lib',
  },
  {
    name: 'Tesseract.js & Tesseract OCR',
    license: 'Apache-2.0',
    purpose:
      'Client-side OCR for English, Hindi, and additional languages with local browser caching.',
    source: 'https://github.com/naptha/tesseract.js',
  },
  {
    name: 'JSZip',
    license: 'MIT OR GPL-3.0-or-later',
    purpose: 'ZIP archive creation for batch exports, image bundles, and EPUBs.',
    source: 'https://github.com/Stuk/jszip',
  },
  {
    name: 'docx',
    license: 'MIT',
    purpose: 'Basic DOCX document generation from extracted PDF text.',
    source: 'https://github.com/dolanmiu/docx',
  },
  {
    name: 'jsPDF',
    license: 'MIT',
    purpose: 'Supplemental PDF generation utilities.',
    source: 'https://github.com/parallax/jsPDF',
  },
  {
    name: 'qrcode / jsQR / JsBarcode',
    license: 'MIT / Apache-2.0 / MIT',
    purpose: 'QR code generation & decoding and 1D barcode generation.',
    source: 'https://github.com/soldair/node-qrcode',
  },
  {
    name: 'marked & DOMPurify',
    license: 'MIT / Apache-2.0',
    purpose: 'Safe Markdown parsing and HTML sanitization.',
    source: 'https://github.com/markedjs/marked',
  },
  {
    name: 'React, Vite, Tailwind CSS, Zustand, Lucide Icons',
    license: 'MIT / ISC',
    purpose: 'UI framework, bundler, styling, state management, and icons.',
    source: 'https://github.com/facebook/react',
  },
];

export function LicensesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SeoHead
        title="Open Source Licenses & Attribution | PDF Toolkit"
        description="Complete open source license notices, AGPL-3.0 compliance details, and source links for PDF Toolkit. 100% private, runs in your browser."
        routePath="/licenses/"
        ogImagePath="og/default.png"
      />

      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Tools
      </Link>

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Scale className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Open Source Licenses & Source</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            PDF Toolkit runs 100% locally in your browser using free, open-source software.
            MuPDF is not used; Ghostscript (AGPL-3.0-or-later) is used lazily for optimization and PDF/A tools.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {LIBRARIES.map((lib) => (
          <div
            key={lib.name}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-900 dark:text-white">
                {lib.name}
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {lib.license}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {lib.purpose}
            </p>
            {lib.note && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {lib.note}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-4 text-xs">
              <a
                href={lib.source}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
              >
                Upstream Source <ExternalLink className="h-3 w-3" />
              </a>
              {lib.wrapper && (
                <a
                  href={lib.wrapper}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                >
                  WASM Build Source <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
