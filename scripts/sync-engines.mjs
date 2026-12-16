import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicEngines = path.join(rootDir, 'public', 'engines');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(srcRel, destRel) {
  const src = path.join(rootDir, srcRel);
  const dest = path.join(publicEngines, destRel);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing engine asset: ${srcRel}`);
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

// 1. PDF.js worker
copyFile(
  'node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
  'pdfjs/pdf.worker.min.mjs'
);

// 2. QPDF WASM (@wasm-zoo/qpdf)
copyFile('node_modules/@wasm-zoo/qpdf/browser-qpdf.js', 'qpdf/browser-qpdf.js');
copyFile('node_modules/@wasm-zoo/qpdf/qpdf-core.js', 'qpdf/qpdf-core.js');
copyFile('node_modules/@wasm-zoo/qpdf/qpdf-core.wasm', 'qpdf/qpdf-core.wasm');

// 3. Ghostscript WASM (@wasm-zoo/ghostscript)
copyFile(
  'node_modules/@wasm-zoo/ghostscript/browser-ghostscript.js',
  'ghostscript/browser-ghostscript.js'
);
copyFile(
  'node_modules/@wasm-zoo/ghostscript/gs-core.js',
  'ghostscript/gs-core.js'
);
copyFile(
  'node_modules/@wasm-zoo/ghostscript/gs-core.wasm',
  'ghostscript/gs-core.wasm'
);

// 4. Tesseract.js worker & core scripts
copyFile(
  'node_modules/tesseract.js/dist/worker.min.js',
  'tesseract/worker.min.js'
);
for (const coreFile of [
  'tesseract-core-relaxedsimd-lstm.wasm.js',
  'tesseract-core-simd-lstm.wasm.js',
  'tesseract-core-lstm.wasm.js',
  'tesseract-core-relaxedsimd.wasm.js',
  'tesseract-core-simd.wasm.js',
  'tesseract-core.wasm.js',
]) {
  copyFile(
    `node_modules/tesseract.js-core/${coreFile}`,
    `tesseract/${coreFile}`
  );
}

console.log('Synced PDF.js, QPDF, Ghostscript, and Tesseract engine assets to public/engines.');
