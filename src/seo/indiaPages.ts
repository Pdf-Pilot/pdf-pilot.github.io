import type { ToolFaq } from './toolSeoContent';

export interface IndiaLandingSpec {
  slug: string;
  route: string;
  hindiRoute?: string;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  primaryKeyword: string;
  toolKind: 'compress' | 'unlock' | 'resize';
  targetKb?: number;
  howToSteps: Array<{ title: string; detail: string }>;
  features: string[];
  whyUseParagraphs: string[];
  faqs: ToolFaq[];
  relatedRoutes: string[];
}

export const INDIA_LANDING_PAGES: IndiaLandingSpec[] = [
  {
    slug: 'compress-pdf-to-100kb',
    route: '/compress-pdf-to-100kb/',
    hindiRoute: '/hi/compress-pdf-to-100kb/',
    seoTitle: 'Compress PDF to 100KB Free No Upload | PDF Toolkit',
    metaDescription:
      'Reduce PDF size under 100KB for SSC, UPSC, PAN, and Passport portals cleanly without blurring text. 100% private, runs in your browser offline.',
    h1: 'Compress PDF to 100KB Online Free (No Upload)',
    lead: 'Automatically shrink scanned certificates, marksheets, and forms below 100 KB inside your browser using Ghostscript WebAssembly.',
    primaryKeyword: 'compress pdf to 100kb',
    toolKind: 'compress',
    targetKb: 100,
    howToSteps: [
      {
        title: 'Choose your oversized PDF',
        detail:
          'Drop your scanned marksheet, caste certificate, or ID document. It stays strictly on your phone or laptop.',
      },
      {
        title: 'Verify Target Size (100 KB) mode',
        detail:
          'The 100 KB portal target is pre-selected. You can also adjust the KB limit or switch to grayscale if needed.',
      },
      {
        title: 'Compress locally with Ghostscript',
        detail:
          'Ghostscript WebAssembly automatically tests progressively lighter DPI passes until your file drops under 100 KB.',
      },
      {
        title: 'Download and upload to the portal',
        detail:
          'Check the final file size badge and upload the crisp PDF directly to SSC, UPSC, IBPS, or state portals.',
      },
    ],
    features: [
      'Automatic multi-pass target-size tuning aimed at 100 KB or less.',
      'Keeps text sharp while downsampling bloated camera or scanner backgrounds.',
      'Zero uploads—ideal for sensitive Aadhaar, PAN, income, and caste certificates.',
      'Works offline on Android Chrome and desktop browsers once loaded.',
    ],
    whyUseParagraphs: [
      'Indian recruitment and e-governance portals such as SSC, UPSC, IBPS, NTA, and state scholarship websites frequently enforce a strict 100 KB ceiling on uploaded PDFs. Uploading Aadhaar cards, 10th/12th marksheets, or income certificates to unknown compression websites exposes personal identity documents to remote servers.',
      'PDF Toolkit runs Ghostscript 10 inside a local Web Worker directly on your device. Target Size mode steps through 140 DPI, 100 DPI, 72 DPI, and optional 55 DPI grayscale until your PDF cleanly passes the 100 KB portal limit—without watermarks or server queues.',
    ],
    faqs: [
      {
        question: 'How do I compress a PDF below 100KB without making text unreadable?',
        answer:
          'Target Size mode starts at 140 DPI color and only steps down resolution or switches to grayscale if the file still exceeds 100 KB, keeping text readable for verification.',
      },
      {
        question: 'Is it safe to compress Aadhaar or PAN PDFs here?',
        answer:
          'Yes. Your document is never uploaded to any server; all Ghostscript compression runs inside your browser memory.',
      },
      {
        question: 'What if a 10-page scanned PDF cannot fit in 100KB?',
        answer:
          'Very long image-heavy PDFs may require splitting unnecessary pages first with Split PDF, or scanning only the required certificate pages.',
      },
      {
        question: 'Does this work on Android phones?',
        answer:
          'Yes. Open the page in mobile Chrome, pick your PDF from Files or Downloads, and download the compressed output directly.',
      },
    ],
    relatedRoutes: [
      '/compress-pdf-to-200kb/',
      '/compress-pdf-to-50kb/',
      '/split-pdf/',
      '/unlock-aadhaar-pdf/',
    ],
  },
  {
    slug: 'compress-pdf-to-200kb',
    route: '/compress-pdf-to-200kb/',
    hindiRoute: '/hi/compress-pdf-to-200kb/',
    seoTitle: 'Compress PDF to 200KB Free No Upload | PDF Toolkit',
    metaDescription:
      'Shrink PDF documents under 200KB for college admissions, DigiLocker, and scholarship portals fast. 100% private, runs in your browser offline.',
    h1: 'Compress PDF to 200KB Online Free',
    lead: 'Reduce multi-page PDF documents below 200 KB locally for university admissions, passport renewals, and scholarship portals.',
    primaryKeyword: 'compress pdf to 200kb',
    toolKind: 'compress',
    targetKb: 200,
    howToSteps: [
      {
        title: 'Add your PDF document',
        detail:
          'Select your multi-page marksheet, domicile certificate, or resume PDF from your device.',
      },
      {
        title: 'Keep the 200 KB preset active',
        detail:
          'Target Size mode is set to 200 KB so Ghostscript optimizes image streams automatically.',
      },
      {
        title: 'Run local compression',
        detail:
          'Click Compress PDF to process pages locally in a Web Worker without network uploads.',
      },
      {
        title: 'Save your <200 KB file',
        detail:
          'Verify the compressed byte size and download your ready-to-upload PDF immediately.',
      },
    ],
    features: [
      'Pre-tuned 200 KB target-size pipeline for Indian university and scholarship portals.',
      'Retains color stamps and signatures whenever 140 DPI or 100 DPI fits under 200 KB.',
      'Zero file uploads, zero daily limits, and zero watermarks.',
      'Instant before-and-after percentage reduction readout.',
    ],
    whyUseParagraphs: [
      'A 200 KB limit is one of the most common upload thresholds across NTA, state CET counseling, AICTE scholarships, and Indian banking KYC portals. Multi-page mobile scans easily hit 2 MB to 8 MB, causing instant upload rejections.',
      'With PDF Toolkit, Ghostscript WebAssembly optimizes duplicate resources, compresses fonts, and downsamples embedded photos inside your browser so your personal records never leave your phone or PC.',
    ],
    faqs: [
      {
        question: 'Will my colored seal and signature stay visible under 200KB?',
        answer:
          'Yes. When 140 DPI or 100 DPI color fits inside 200 KB, full color is preserved automatically.',
      },
      {
        question: 'Can I compress a 3-page PDF under 200KB?',
        answer:
          'Most 1 to 4 page scanned certificates fit comfortably under 200 KB at 72–100 DPI. For 10+ page documents, remove blank or extra pages first.',
      },
      {
        question: 'Are there any watermarks or limits?',
        answer:
          'No watermarks and no daily limits—every compression happens locally on your hardware.',
      },
      {
        question: 'Does it work offline?',
        answer:
          'Yes, once cached on first visit, you can compress PDFs under 200 KB without mobile data.',
      },
    ],
    relatedRoutes: [
      '/compress-pdf-to-100kb/',
      '/compress-pdf-to-1mb/',
      '/images-to-pdf/',
      '/merge-pdf/',
    ],
  },
  {
    slug: 'compress-pdf-to-50kb',
    route: '/compress-pdf-to-50kb/',
    seoTitle: 'Compress PDF to 50KB Free – No Upload | PDF Toolkit',
    metaDescription:
      'Reduce single-page PDFs cleanly under 50KB for strict government, RRB, and exam form upload portals. 100% private, runs in your browser offline.',
    h1: 'Compress PDF to 50KB for Form Upload Online Free',
    lead: 'Shrink single-page certificates, declarations, and ID scans below 50 KB locally in your browser.',
    primaryKeyword: 'compress pdf to 50kb',
    toolKind: 'compress',
    targetKb: 50,
    howToSteps: [
      {
        title: 'Select your single-page PDF',
        detail:
          'Drop a 1-page declaration, certificate, or ID scan that needs to fit below 50 KB.',
      },
      {
        title: 'Use the 50 KB target preset',
        detail:
          'Ghostscript steps down DPI and uses crisp grayscale if needed to hit the tight 50 KB cap.',
      },
      {
        title: 'Run compression locally',
        detail:
          'Processing executes inside an isolated Web Worker on your CPU with zero uploads.',
      },
      {
        title: 'Download and inspect clarity',
        detail:
          'Open the downloaded PDF to confirm every number and signature remains legible before uploading.',
      },
    ],
    features: [
      'Aggressive 50 KB multi-pass compression with automatic grayscale fallback.',
      'Strips duplicate objects and subsets fonts cleanly via Ghostscript.',
      'No server upload—safe for bank passbooks, signatures, and identity cards.',
      'Works on mobile Chrome and desktop browsers.',
    ],
    whyUseParagraphs: [
      'Several state PSC, railway (RRB), and recruitment portals enforce ultra-tight 50 KB limits for single-page PDF attachments. Standard "Medium" online compressors rarely drop below 150 KB, forcing repeated trial and error.',
      'Our 50 KB preset runs Ghostscript WebAssembly locally across progressive DPI and grayscale steps to squeeze single-page scans as small as possible while keeping characters readable.',
    ],
    faqs: [
      {
        question: 'Can every PDF fit inside 50KB?',
        answer:
          'Single-page digital PDFs and clean 1-page scans usually fit under 50 KB. Multi-page full-color photo PDFs cannot mathematically fit in 50 KB without splitting pages first.',
      },
      {
        question: 'Why does 50KB mode sometimes switch to grayscale?',
        answer:
          'Removing RGB color channels cuts image payload roughly by 3x while keeping black text crisp—ideal for form verification.',
      },
      {
        question: 'How can I make a 2-page PDF fit under 50KB?',
        answer:
          'Try cropping wide white scan borders with Crop PDF or converting to Black & White first, then compressing.',
      },
      {
        question: 'Is there any signup or upload?',
        answer: 'No signup and zero server uploads—everything runs on your device.',
      },
    ],
    relatedRoutes: [
      '/compress-pdf-to-100kb/',
      '/black-and-white-pdf/',
      '/crop-pdf/',
      '/split-pdf/',
    ],
  },
  {
    slug: 'compress-pdf-to-1mb',
    route: '/compress-pdf-to-1mb/',
    seoTitle: 'Compress PDF to 1MB Online – No Upload | PDF Toolkit',
    metaDescription:
      'Reduce large scanned PDF files under 1MB while keeping crisp color, stamps, and vector text intact. 100% private, runs in your browser offline.',
    h1: 'Compress PDF to 1MB Online Free',
    lead: 'Shrink bulky multi-page PDF portfolios, resumes, and visa documents below 1 MB without uploading to cloud servers.',
    primaryKeyword: 'compress pdf to 1mb',
    toolKind: 'compress',
    targetKb: 1024,
    howToSteps: [
      {
        title: 'Load your large PDF',
        detail:
          'Select your multi-page resume, visa packet, or project report—even 35 MB+ files are handled safely.',
      },
      {
        title: 'Use the 1 MB (1024 KB) target',
        detail:
          'The target preset optimizes image quality at high DPI first so color charts and signatures stay crisp.',
      },
      {
        title: 'Compress via Ghostscript WASM',
        detail:
          'All re-encoding runs locally inside your browser without consuming upload bandwidth.',
      },
      {
        title: 'Download your <1 MB PDF',
        detail:
          'Verify the reduced file size and share cleanly via email, WhatsApp, or job portals.',
      },
    ],
    features: [
      'Preserves full color and sharp 140–150 DPI quality when targeting 1 MB.',
      'Ideal for job portals (Naukri, LinkedIn), visa applications, and MCA/GST filings.',
      'Memory-safe worker execution even on large multi-page PDFs.',
      'Zero uploads, zero watermarks, works offline.',
    ],
    whyUseParagraphs: [
      'Most job application portals, passport/visa checklists, and GST/MCA filings cap PDF uploads at 1 MB or 2 MB. When you combine several scanned documents into one file, the total size easily balloons past 10 MB.',
      'Targeting 1 MB locally with Ghostscript WebAssembly trims redundant embedded image pixels while retaining clean readability across 10 to 30 pages—without exposing confidential financial or personal records online.',
    ],
    faqs: [
      {
        question: 'Will compressing to 1MB blur my resume text?',
        answer:
          'No. Vector text and embedded fonts stay untouched; only oversized raster images are downsampled.',
      },
      {
        question: 'Can I compress a 20MB PDF to under 1MB?',
        answer:
          'Yes, especially when the 20 MB comes from raw phone camera photos or 600 DPI scans.',
      },
      {
        question: 'Are my resume and financial files uploaded?',
        answer: 'Never. Processing stays 100% inside your browser.',
      },
      {
        question: 'Can I compare file sizes before and after?',
        answer:
          'Yes, the output banner displays exact original bytes, compressed bytes, and percentage saved.',
      },
    ],
    relatedRoutes: [
      '/compress-pdf/',
      '/compress-pdf-to-200kb/',
      '/merge-pdf/',
      '/linearize-pdf/',
    ],
  },
  {
    slug: 'unlock-aadhaar-pdf',
    route: '/unlock-aadhaar-pdf/',
    hindiRoute: '/hi/unlock-aadhaar-pdf/',
    seoTitle: 'Unlock Aadhaar and Bank PDF Free Online | PDF Toolkit',
    metaDescription:
      'Remove passwords from e-Aadhaar and bank statement PDFs locally via QPDF with zero privacy risk. 100% private, runs in your browser with no upload.',
    h1: 'Unlock e-Aadhaar & Bank Statement PDF Online Free',
    lead: 'Permanently remove the open password from your downloaded e-Aadhaar or bank statement PDF—without ever sending your ID or password to a server.',
    primaryKeyword: 'unlock aadhaar pdf',
    toolKind: 'unlock',
    howToSteps: [
      {
        title: 'Select your locked e-Aadhaar or bank PDF',
        detail:
          'Drop your password-protected PDF here. It never leaves your phone or computer.',
      },
      {
        title: 'Enter the PDF password locally',
        detail:
          'For e-Aadhaar, enter the 8-character password: first 4 CAPITAL letters of your name + birth year (e.g., ANIS1996).',
      },
      {
        title: 'Decrypt with QPDF WebAssembly',
        detail:
          'QPDF removes encryption and owner restrictions completely inside your local browser tab.',
      },
      {
        title: 'Download your unlocked PDF',
        detail:
          'Save the password-free PDF so you can print, merge, or upload it to portals that reject locked files.',
      },
    ],
    features: [
      '100% safe for e-Aadhaar, e-PAN, CDSL/NSDL statements, and bank e-statements.',
      'Uses real QPDF 12 WebAssembly decryption—never sends passwords over the internet.',
      'Removes both open passwords and print/edit restrictions.',
      'Works offline on mobile Chrome and desktop.',
    ],
    whyUseParagraphs: [
      'Indian portals and print shops routinely reject password-protected e-Aadhaar PDFs and bank statements. Yet uploading your Aadhaar PDF and typing your personal password onto a random cloud website is a severe privacy risk.',
      'PDF Toolkit decrypts your e-Aadhaar or bank PDF 100% inside your browser using QPDF compiled to WebAssembly. Once unlocked, you can also permanently mask or redact sensitive digits using True Redaction or compress it below 100 KB offline.',
    ],
    faqs: [
      {
        question: 'What is the standard e-Aadhaar PDF password format?',
        answer:
          'UIDAI e-Aadhaar uses an 8-character password: the first 4 letters of your name in CAPITAL letters followed by your 4-digit year of birth (YYYY), such as RAVI1995.',
      },
      {
        question: 'Is it safe to enter my Aadhaar or bank PDF password here?',
        answer:
          'Yes. You can even turn off Wi-Fi/mobile data after loading the page and unlock your PDF completely offline—zero data leaves your device.',
      },
      {
        question: 'Can this tool crack an unknown password?',
        answer:
          'No. You must know the valid open password for the PDF; QPDF performs legitimate decryption, not brute-force cracking.',
      },
      {
        question: 'Can I compress or mask the unlocked Aadhaar PDF afterwards?',
        answer:
          'Yes. After unlocking, use Redact PDF to permanently black out digits or Compress PDF to 100KB for portal uploads.',
      },
    ],
    relatedRoutes: [
      '/unlock-pdf/',
      '/compress-pdf-to-100kb/',
      '/redact-pdf/',
      '/protect-pdf/',
    ],
  },
  {
    slug: 'resize-pdf-for-exam-form',
    route: '/resize-pdf-for-exam-form/',
    seoTitle: 'Resize PDF for Exam Forms Online Free | PDF Toolkit',
    metaDescription:
      'Resize PDF pages cleanly to A4 and optimize below 100KB or 200KB for SSC, UPSC, NTA, and IBPS forms. 100% private, runs in your browser offline.',
    h1: 'Resize & Optimize PDF for Indian Exam Forms (SSC, UPSC, NTA)',
    lead: 'Standardize mobile-scanned documents to A4 size and optimize file sizes for Indian government and competitive exam portals.',
    primaryKeyword: 'resize pdf for exam form',
    toolKind: 'resize',
    howToSteps: [
      {
        title: 'Load your scanned document PDF',
        detail:
          'Drop your certificate or form PDF created from mobile camera scans.',
      },
      {
        title: 'Choose A4 Paper Size & Fit Mode',
        detail:
          'Select A4 with "Fit proportionally" so oversized camera pages normalize cleanly to standard A4 dimensions.',
      },
      {
        title: 'Apply page resizing locally',
        detail:
          'Your pages are scaled proportionally inside a local Web Worker without losing content.',
      },
      {
        title: 'Optional: Compress to portal KB limits',
        detail:
          'If the exam portal requires under 100 KB or 200 KB, run the resized file through Compress PDF to 100KB next.',
      },
    ],
    features: [
      'Fixes mismatched page dimensions from phone scanner apps into clean A4 sheets.',
      'Supports A4, Letter, Legal, A3, A5, and custom point sizes.',
      'Pairs seamlessly with 50 KB / 100 KB / 200 KB compression presets.',
      'Zero uploads—safe for admit cards, certificates, and ID proofs.',
    ],
    whyUseParagraphs: [
      'Exam portals for UPSC, SSC, NTA (JEE/NEET), GATE, and IBPS often reject PDFs that have irregular mobile-camera page dimensions or exceed strict KB ceilings. Normalizing page sizes to A4 first ensures verification officers see clean, printable documents without clipped edges.',
      'PDF Toolkit lets Indian students resize, crop dark scan borders, merge multiple marksheets, and compress below 100 KB or 200 KB completely offline from phone or laptop.',
    ],
    faqs: [
      {
        question: 'Which paper size do Indian exam portals expect for PDFs?',
        answer:
          'A4 Portrait (595 × 842 pt) is the standard paper format expected by UPSC, SSC, NTA, and university portals.',
      },
      {
        question: 'Should I resize to A4 before compressing to 100KB?',
        answer:
          'Yes—first crop dark edges or resize to A4, then run Compress PDF to 100KB or 200KB for the cleanest portal submission.',
      },
      {
        question: 'Can I combine my 10th and 12th marksheets into one PDF?',
        answer:
          'Yes. Use Merge PDF first to combine both marksheets, then resize to A4 and compress to your portal limit.',
      },
      {
        question: 'Does this work offline on mobile phones?',
        answer:
          'Yes. Once loaded, all resizing and compression tools work offline on Android Chrome.',
      },
    ],
    relatedRoutes: [
      '/compress-pdf-to-100kb/',
      '/compress-pdf-to-200kb/',
      '/crop-scan-borders-pdf/',
      '/merge-pdf/',
    ],
  },
];

export function getIndiaLandingBySlug(
  slug: string | undefined
): IndiaLandingSpec | undefined {
  if (!slug) return undefined;
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return INDIA_LANDING_PAGES.find((p) => p.slug === clean);
}
