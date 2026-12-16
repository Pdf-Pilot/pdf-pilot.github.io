export interface BlogPost {
  slug: string;
  route: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  publishedAt: string;
  readingTime: string;
  author: string;
  relatedToolRoutes: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-compress-pdf-without-losing-quality',
    route: '/blog/how-to-compress-pdf-without-losing-quality/',
    title: 'How to Compress a PDF Without Losing Quality (And Without Uploading)',
    seoTitle: 'How to Compress a PDF Without Losing Quality | PDF Toolkit',
    metaDescription:
      'Learn how Ghostscript shrinks bloated scanned PDFs by 50–85% while keeping text razor sharp. 100% private, runs in your browser.',
    primaryKeyword: 'how to compress pdf without losing quality',
    publishedAt: '2026-12-16',
    readingTime: '4 min read',
    author: 'PDF Toolkit Engineering',
    relatedToolRoutes: [
      '/compress-pdf/',
      '/compress-pdf-to-100kb/',
      '/downsample-pdf-images/',
    ],
    sections: [
      {
        heading: 'Why PDF files become unnecessarily huge',
        paragraphs: [
          'Most oversized PDFs are bloated for two simple reasons: phone scanners embed raw 300–600 DPI JPEG/PNG images for every page, and desktop exports embed duplicate font subsets or uncompressed color streams. Text itself rarely accounts for more than a few kilobytes.',
          'Because text is stored as vector outlines (when exported digitally) and photographs are stored as raster bitmaps, smart compression shrinks the raster images without touching the vector glyphs.',
        ],
      },
      {
        heading: 'Choosing the right Ghostscript DPI preset',
        paragraphs: [
          'Using Ghostscript 10 compiled to WebAssembly inside PDF Toolkit, you can pick the exact balance between file size and readability:',
        ],
        bullets: [
          'Printer (300 DPI): Best for brochures and print proofs where photo grain matters.',
          'eBook (150 DPI): The sweet spot for resumes, reports, and multi-page assignments—sharp on screens and typically 50–70% smaller.',
          'Screen (72 DPI): Ideal when email or government portals enforce tight 100 KB or 200 KB limits.',
          'Target Size Mode (50 KB / 100 KB / 200 KB): Automatically tests progressive DPI levels until your file fits under the exact portal ceiling.',
        ],
      },
      {
        heading: 'Extra tricks when a PDF is still too large',
        paragraphs: [
          'If your document still exceeds a strict portal threshold after 150 DPI compression, convert color scans to Grayscale PDF (which eliminates two of the three RGB color channels) or remove extra cover pages with Split PDF before compressing again.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-merge-pdfs-on-android',
    route: '/blog/how-to-merge-pdfs-on-android/',
    title: 'How to Merge PDFs on Android Free Without Installing Apps',
    seoTitle: 'How to Merge PDFs on Android Free – No App | PDF Toolkit',
    metaDescription:
      'Step-by-step guide to combining multiple PDFs on Android Chrome without installing bloatware or uploading files. 100% private, runs in your browser.',
    primaryKeyword: 'how to merge pdfs on android',
    publishedAt: '2026-12-16',
    readingTime: '3 min read',
    author: 'PDF Toolkit Engineering',
    relatedToolRoutes: ['/merge-pdf/', '/images-to-pdf/', '/reorder-pdf-pages/'],
    sections: [
      {
        heading: 'Skip Play Store adware and cloud upload queues',
        paragraphs: [
          'Many Android PDF combiner apps ask for broad storage permissions, inject watermarks, or push weekly subscriptions—while online combiners upload your personal documents over mobile data.',
          'With PDF Toolkit in Android Chrome, you can merge PDFs directly inside your browser tab, and even install it as a lightweight Progressive Web App (PWA) for offline use.',
        ],
      },
      {
        heading: 'Step-by-step on Android Chrome',
        paragraphs: ['Follow these four quick steps on any Android phone:'],
        bullets: [
          'Open the Merge PDF tool in Chrome.',
          'Tap the upload box and select Files → Documents/Downloads, then long-press to pick multiple PDFs.',
          'Use the Up and Down arrows to arrange documents in the exact sequence you want.',
          'Tap Merge PDFs and save the combined file straight into your Downloads folder.',
        ],
      },
    ],
  },
  {
    slug: 'is-it-safe-to-use-online-pdf-tools',
    route: '/blog/is-it-safe-to-use-online-pdf-tools/',
    title: 'Is It Safe to Use Online PDF Tools? What Actually Happens to Your Files',
    seoTitle: 'Is It Safe to Use Online PDF Tools? Privacy Guide | PDF Toolkit',
    metaDescription:
      'Understand the privacy risks of server-based PDF websites vs 100% client-side WebAssembly tools and how to verify zero uploads in DevTools.',
    primaryKeyword: 'is it safe to use online pdf tools',
    publishedAt: '2026-12-16',
    readingTime: '5 min read',
    author: 'PDF Toolkit Engineering',
    relatedToolRoutes: [
      '/how-local-processing-works/',
      '/redact-pdf/',
      '/protect-pdf/',
    ],
    sections: [
      {
        heading: 'The hidden risk of cloud PDF converters',
        paragraphs: [
          'When a traditional PDF website says "we delete files after 1 hour," your bank statement, Aadhaar card, tax return, or signed NDA still travels over the internet, lands on a third-party server disk or object bucket, and passes through remote logging pipelines.',
          'For casual public flyers that may be fine—but for identity documents, medical records, salary slips, and legal contracts, zero upload is the only verifiable guarantee.',
        ],
      },
      {
        heading: 'How client-side WebAssembly tools eliminate upload risk',
        paragraphs: [
          'Modern browsers can run C/C++ engines like QPDF and Ghostscript compiled to WebAssembly inside isolated Web Workers. The browser reads your file from local disk into RAM, processes every page on your own CPU, and hands you a local Blob download.',
        ],
        bullets: [
          'Verify it yourself: Open Chrome DevTools (F12) → Network tab while running Merge or Compress—you will see zero POST requests carrying your PDF.',
          'Airplane Mode test: Once PDF Toolkit loads once, turn off Wi-Fi or mobile data and run Merge, Split, or AES-256 Encrypt completely offline.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-reduce-pdf-size-for-exam-form-upload',
    route: '/blog/how-to-reduce-pdf-size-for-exam-form-upload/',
    title: 'How to Reduce PDF Size to 100KB or 200KB for Indian Exam Form Uploads',
    seoTitle: 'Reduce PDF Size for Exam Form Upload (100KB/200KB) | PDF Toolkit',
    metaDescription:
      'Practical guide for SSC, UPSC, NTA JEE/NEET, and IBPS candidates to resize and compress marksheets and certificates under 100KB or 200KB locally.',
    primaryKeyword: 'how to reduce pdf size for exam form upload',
    publishedAt: '2026-12-16',
    readingTime: '4 min read',
    author: 'PDF Toolkit Engineering',
    relatedToolRoutes: [
      '/compress-pdf-to-100kb/',
      '/compress-pdf-to-200kb/',
      '/resize-pdf-for-exam-form/',
    ],
    sections: [
      {
        heading: 'Common PDF size limits across Indian portals',
        paragraphs: [
          'Indian government and academic portals impose strict maximum file sizes so verification servers can archive millions of applications:',
        ],
        bullets: [
          '50 KB – 100 KB: Single-page caste/income certificates, PAN/Passport Seva attachments, SSC/RRB declarations.',
          '100 KB – 200 KB: NTA JEE/NEET category certificates, state scholarship marksheets, university counseling uploads.',
          '500 KB – 1 MB: Multi-page UPSC DAF packets, visa portfolios, and job portal resumes.',
        ],
      },
      {
        heading: 'Best 3-step workflow for crisp, portal-ready PDFs',
        paragraphs: [
          'Instead of taking blurry low-resolution screenshots, follow this reliable local workflow:',
        ],
        bullets: [
          '1. Crop dark tabletop borders around your phone scan using Crop Scan Borders.',
          '2. Normalize huge camera dimensions to standard A4 using Resize PDF for Exam Forms.',
          '3. Run Compress PDF to 100KB (or 200KB) so Ghostscript automatically hits your exact portal limit while preserving sharp text.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-unlock-aadhaar-pdf-and-bank-statements-safely',
    route: '/blog/how-to-unlock-aadhaar-pdf-and-bank-statements-safely/',
    title: 'How to Unlock e-Aadhaar and Bank Statement PDFs Safely Without Uploading',
    seoTitle: 'Unlock Aadhaar & Bank Statement PDFs Safely | PDF Toolkit',
    metaDescription:
      'Learn standard UIDAI e-Aadhaar password rules and how to permanently remove PDF passwords inside your browser using QPDF WebAssembly.',
    primaryKeyword: 'how to unlock aadhaar pdf safely',
    publishedAt: '2026-12-16',
    readingTime: '3 min read',
    author: 'PDF Toolkit Engineering',
    relatedToolRoutes: [
      '/unlock-aadhaar-pdf/',
      '/redact-pdf/',
      '/protect-pdf/',
    ],
    sections: [
      {
        heading: 'Standard e-Aadhaar PDF password format',
        paragraphs: [
          'Official UIDAI e-Aadhaar PDFs are encrypted with an 8-character password made of the first 4 letters of your name in CAPITAL letters followed by your 4-digit year of birth (YYYY). For example, if your name is Priya Sharma and birth year is 1998, the password is PRIY1998.',
        ],
      },
      {
        heading: 'Why you should never type your Aadhaar password on cloud websites',
        paragraphs: [
          'Sending both your Aadhaar PDF and its decryption password to a remote server hands over full access to your identity document. PDF Toolkit uses QPDF compiled to WebAssembly so decryption runs strictly inside your browser tab.',
        ],
        bullets: [
          'Open Unlock Aadhaar PDF and load the file locally.',
          'Enter your 8-character password (stored only in local RAM for the operation).',
          'Download the unlocked PDF—or use True Redaction next if you want to mask the first 8 digits before sharing.',
        ],
      },
    ],
  },
];

export const TWENTY_ARTICLE_PLAN = [
  { priority: 1, title: 'How to Compress a PDF Without Losing Quality (And Without Uploading)', keyword: 'how to compress pdf without losing quality', status: 'Published' },
  { priority: 2, title: 'How to Reduce PDF Size to 100KB or 200KB for Indian Exam Form Uploads', keyword: 'how to reduce pdf size for exam form upload', status: 'Published' },
  { priority: 3, title: 'Is It Safe to Use Online PDF Tools? What Actually Happens to Your Files', keyword: 'is it safe to use online pdf tools', status: 'Published' },
  { priority: 4, title: 'How to Merge PDFs on Android Free Without Installing Apps', keyword: 'how to merge pdfs on android', status: 'Published' },
  { priority: 5, title: 'How to Unlock e-Aadhaar and Bank Statement PDFs Safely Without Uploading', keyword: 'how to unlock aadhaar pdf safely', status: 'Published' },
  { priority: 6, title: 'How to Convert Photos to PDF on Mobile for College Assignments', keyword: 'how to convert photos to pdf on mobile', status: 'Planned' },
  { priority: 7, title: 'SSC, UPSC, and NTA Document Upload Rules: PDF Size & DPI Checklist', keyword: 'upsc ssc pdf size limit guidelines', status: 'Planned' },
  { priority: 8, title: 'True PDF Redaction vs Drawing a Black Box: Why Most Redactions Leak Data', keyword: 'true pdf redaction vs black box', status: 'Planned' },
  { priority: 9, title: 'How to OCR Hindi and English Scanned PDFs Offline', keyword: 'how to ocr hindi pdf offline', status: 'Planned' },
  { priority: 10, title: 'AES-256 PDF Encryption Explained: User vs Owner Passwords', keyword: 'aes 256 pdf encryption explained', status: 'Planned' },
  { priority: 11, title: 'PDF/A-1b vs PDF/A-2b: Which Archival Standard Should You Choose?', keyword: 'pdf a 1b vs pdf a 2b', status: 'Planned' },
  { priority: 12, title: 'How to Interleave Odd and Even Pages from a Single-Sided Scanner', keyword: 'interleave odd even scanned pdf pages', status: 'Planned' },
  { priority: 13, title: 'How to Split a Large PDF by Chapters or Bookmarks Automatically', keyword: 'split pdf by bookmarks chapters', status: 'Planned' },
  { priority: 14, title: 'How to Remove Blank Pages and Crop Scanner Borders Automatically', keyword: 'remove blank pages from scanned pdf', status: 'Planned' },
  { priority: 15, title: 'How to Extract Tables from PDF Statements into Clean CSV Files', keyword: 'extract table from pdf to csv', status: 'Planned' },
  { priority: 16, title: 'How to Print a PDF as a Saddle-Stitch Booklet at Home', keyword: 'print pdf as booklet layout', status: 'Planned' },
  { priority: 17, title: 'How to Sanitize a PDF to Strip Hidden Metadata, Scripts, and Attachments', keyword: 'remove hidden metadata from pdf', status: 'Planned' },
  { priority: 18, title: 'How to Repair a Corrupted PDF That Refuses to Open', keyword: 'how to repair corrupted pdf file', status: 'Planned' },
  { priority: 19, title: 'How to Add Legal Bates Numbering to Discovery PDFs Free', keyword: 'how to add bates numbering to pdf', status: 'Planned' },
  { priority: 20, title: 'Why Word/Excel to PDF Cannot Run Reliably Offline in a Browser', keyword: 'convert docx to pdf offline browser limits', status: 'Planned' },
];

export function getBlogPostBySlug(slug: string | undefined): BlogPost | undefined {
  if (!slug) return undefined;
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return BLOG_POSTS.find((p) => p.slug === clean);
}
