import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { SeoHead } from './SeoHead';

export function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <SeoHead
        title="About PDF Pilot – Open-Source Local PDF Suite"
        description="Learn who builds PDF Pilot, why it runs 100% client-side with zero servers, and which open-source WebAssembly engines power it."
        routePath="/about/"
        ogImagePath="og/default.png"
      />
      <h1 className="text-3xl font-extrabold tracking-tight">
        About PDF Pilot
      </h1>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <p>
          <strong>PDF Pilot</strong> is a free, open-source, 100% browser-based PDF suite built for people who refuse to upload sensitive financial, identity, academic, or legal documents to third-party servers.
        </p>
        <h2 className="pt-2 text-lg font-bold text-slate-900 dark:text-white">
          Creator &amp; Quality Standards
        </h2>
        <p>
          Created and maintained by{' '}
          <a
            href="https://khushwinder-dev.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            Khushwinder (khushwinder-dev.github.io)
          </a>
          . Every tool and guide in PDF Pilot is tested across desktop and mobile browsers so common document workflows run fast, accurately, and privately right on your device.
        </p>
        <p>
          Released as free open-source software under the AGPL-3.0-or-later license (matching upstream Ghostscript), every tool runs locally using vetted open-source engines: <strong>@cantoo/pdf-lib</strong>, <strong>Mozilla PDF.js</strong>, <strong>QPDF 12 WebAssembly</strong>, <strong>Ghostscript 10 WebAssembly</strong>, and <strong>Tesseract.js OCR</strong>.
        </p>
        <h2 className="pt-2 text-lg font-bold text-slate-900 dark:text-white">
          Accurate Formats &amp; Browser Boundaries
        </h2>
        <p>
          When a document format requires desktop office software to preserve complex layouts—such as Microsoft Word <code>.docx</code>, Excel <code>.xlsx</code>, or PowerPoint <code>.pptx</code>—PDF Pilot marks it as <strong>Not available offline</strong> and shares safe local desktop export steps instead of producing broken files.
        </p>
        <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold">
          <Link to="/how-local-processing-works/" className="text-blue-600 hover:underline">
            How Local Processing Works →
          </Link>
          <Link to="/client-side-vs-server-pdf-tools/" className="text-blue-600 hover:underline">
            Client-Side vs Cloud PDF Tools Comparison →
          </Link>
          <Link to="/licenses/" className="text-blue-600 hover:underline">
            View All Open Source Licenses →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function HowLocalProcessingPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <SeoHead
        title="How Local Browser Processing Works – Zero Uploads | PDF Pilot"
        description="Technical proof explaining how WebAssembly, MEMFS, and Web Workers process your PDFs offline inside your browser without servers."
        routePath="/how-local-processing-works/"
        ogImagePath="og/default.png"
      />
      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
        <ShieldCheck className="h-4 w-4" />
        Technical Privacy Architecture
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight">
        How &ldquo;Your Files Never Leave Your Device&rdquo; Actually Works
      </h1>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          1. Static File Hosting Only
        </h2>
        <p>
          PDF Pilot is hosted purely as static HTML, CSS, JavaScript, and WebAssembly assets on GitHub Pages. There is no upload endpoint, no database, and no backend server capable of receiving your files.
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          2. In-Memory Web Workers &amp; WASM Virtual Filesystem
        </h2>
        <p>
          When you pick a PDF, your browser reads the file via the local <code>File.arrayBuffer()</code> API into RAM and transfers it to an isolated Web Worker. Engines like QPDF and Ghostscript run inside an Emscripten in-memory virtual filesystem (<code>MEMFS</code>), write the output back to RAM, and release memory immediately when the job finishes or is cancelled.
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          3. Verify It Yourself in 30 Seconds
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Open browser DevTools (F12) → <strong>Network</strong> tab, run Merge or AES-256 Encrypt, and confirm zero outgoing requests carry document data.</li>
          <li>Load any tool once, switch your phone or laptop to <strong>Airplane Mode</strong>, and run the tool completely offline.</li>
        </ul>
      </div>
    </article>
  );
}

export function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <SeoHead
        title="Privacy Policy – Zero File Uploads | PDF Pilot"
        description="PDF Pilot processes all PDFs locally in your browser. Zero file uploads, zero tracking cookies, and local-only preferences."
        routePath="/privacy-policy/"
        ogImagePath="og/default.png"
      />
      <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <p>Effective date: December 16, 2026</p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Document &amp; File Privacy
        </h2>
        <p>
          We do not collect, transmit, store, or inspect any PDF, image, password, or text you open in PDF Pilot. All document processing executes exclusively inside your local web browser.
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Local Browser Storage
        </h2>
        <p>
          PDF Pilot stores only your UI theme, language preference, saved split/merge preset strings, and recent file <em>names and byte sizes</em> (never file contents) in your browser’s <code>localStorage</code>. You can clear this history in one click on the home page.
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          OCR Language Packs &amp; Static Hosting Logs
        </h2>
        <p>
          If you use OCR tools for the first time in a given language, Tesseract.js downloads the public <code>.traineddata.gz</code> model and caches it in your browser’s IndexedDB/Cache Storage. Standard GitHub Pages HTTP access logs apply when fetching static site assets.
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Cookieless Aggregate Analytics
        </h2>
        <p>
          When enabled by the site administrator, privacy-preserving aggregate pageview analytics (Cloudflare Web Analytics or GoatCounter) operate without cookies, fingerprinting, or personal identifiers.
        </p>
      </div>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <SeoHead
        title="Terms of Use & Open Source License | PDF Pilot"
        description="Terms of use, AGPL-3.0-or-later open-source license notice, and warranty disclaimer for PDF Pilot."
        routePath="/terms/"
        ogImagePath="og/default.png"
      />
      <h1 className="text-3xl font-extrabold tracking-tight">Terms of Use</h1>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <p>
          PDF Pilot is provided free of charge as open-source software under the <strong>AGPL-3.0-or-later</strong> license on an &ldquo;AS IS&rdquo; basis without warranties of any kind.
        </p>
        <p>
          Always keep backups of important original files before modifying, redacting, or compressing documents, and verify output PDFs before submitting them to official portals or printing.
        </p>
        <p>
          You are solely responsible for ensuring you hold lawful rights to process, decrypt, or modify any document you open in your browser.
        </p>
      </div>
    </article>
  );
}

export function ContactPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <SeoHead
        title="Contact – Support & Feedback | PDF Pilot"
        description="Get in touch with the creator of PDF Pilot for feedback, feature requests, or bug reports at khushwinder-dev.github.io."
        routePath="/contact/"
        ogImagePath="og/default.png"
      />
      <h1 className="text-3xl font-extrabold tracking-tight">
        Contact &amp; Feedback
      </h1>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <p>
          Have feedback, a bug report, or a feature suggestion for PDF Pilot? Reach out directly on the creator&apos;s website in a new tab:
        </p>
        <div className="pt-1">
          <a
            href="https://khushwinder-dev.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            Contact Developer (khushwinder-dev.github.io) →
          </a>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-xs text-slate-500 dark:text-slate-400">
          <li>When reporting a bug, mention your browser (e.g., Chrome Android, Edge, Firefox) and which PDF tool you used.</li>
          <li>Never send confidential personal documents when reporting an issue.</li>
        </ul>
      </div>
    </article>
  );
}

export function ComparisonPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-6">
      <SeoHead
        title="Client-Side vs Cloud PDF Tools – Honest Comparison | PDF Pilot"
        description="Compare 100% browser-based WebAssembly PDF tools against cloud upload sites across privacy, speed, offline access, and real format limits."
        routePath="/client-side-vs-server-pdf-tools/"
        ogImagePath="og/default.png"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: 'Client-Side Browser PDF Tools vs Cloud Upload Websites',
          author: { '@type': 'Organization', name: 'PDF Pilot Maintainers' },
        }}
      />
      <h1 className="text-3xl font-extrabold tracking-tight">
        Client-Side WASM PDF Tools vs. Cloud Upload Sites: Honest Comparison
      </h1>
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <p>
          Should you use a 100% client-side browser PDF toolkit or a traditional upload-to-server website? Each architecture has concrete engineering trade-offs. Here is an honest breakdown so you can choose safely.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="py-2 pr-4 font-bold">Factor</th>
                <th className="py-2 pr-4 font-bold text-emerald-700 dark:text-emerald-400">PDF Pilot (Client-Side WASM)</th>
                <th className="py-2 font-bold">Typical Cloud PDF Sites</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="py-2.5 pr-4 font-semibold">Document Privacy</td>
                <td className="py-2.5 pr-4">Zero network upload; files stay strictly in browser RAM.</td>
                <td className="py-2.5">Files uploaded to remote servers; requires trusting deletion policies.</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold">Merge, Split, Rotate, AES-256 Lock</td>
                <td className="py-2.5 pr-4">Instant local execution via @cantoo/pdf-lib &amp; QPDF WASM.</td>
                <td className="py-2.5">Adds upload + queue + download latency; often gated after 2–3 tasks.</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold">Offline &amp; Low-Bandwidth Mobile</td>
                <td className="py-2.5 pr-4">Works offline as a PWA after initial load; saves mobile data.</td>
                <td className="py-2.5">Requires active upload/download bandwidth for every file.</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold">Word / Excel / PPT to PDF</td>
                <td className="py-2.5 pr-4">Honest limitation: marked Not available offline in browser.</td>
                <td className="py-2.5">Server LibreOffice or MS Office clusters convert complex layouts accurately.</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold">Very Large Batch Jobs (1 GB+)</td>
                <td className="py-2.5 pr-4">Constrained by browser tab RAM; best under ~50–100 MB per PDF.</td>
                <td className="py-2.5">Server workers or desktop CLI tools (qpdf, gs) handle multi-GB archives better.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2 className="pt-2 text-lg font-bold text-slate-900 dark:text-white">
          Bottom Line: Which Should You Pick?
        </h2>
        <p>
          For Aadhaar cards, bank statements, income certificates, exam portal uploads (50 KB–200 KB), contracts, merging, splitting, and redaction, client-side processing is strictly safer and faster. For complex Word-to-PDF fidelity or multi-gigabyte batch OCR, use local desktop LibreOffice/Ghostscript CLI rather than untrusted random upload sites.
        </p>
        <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold">
          <Link to="/how-local-processing-works/" className="text-blue-600 hover:underline">
            Read Technical Architecture →
          </Link>
          <Link to="/compress-pdf-to-100kb/" className="text-blue-600 hover:underline">
            Try Compress PDF to 100KB →
          </Link>
        </div>
      </div>
    </article>
  );
}
