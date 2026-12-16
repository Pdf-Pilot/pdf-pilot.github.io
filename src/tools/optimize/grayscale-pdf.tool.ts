import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'grayscale-pdf',
  name: 'Grayscale PDF',
  nameHi: 'PDF को ग्रेस्केल में बदलें',
  description:
    'Convert all colors in a PDF to grayscale using Ghostscript WebAssembly.',
  descriptionHi:
    'Ghostscript WebAssembly से PDF के सभी रंगों को ग्रेस्केल (ब्लैक एंड व्हाइट शेड्स) में बदलें।',
  category: 'optimize',
  icon: 'Contrast',
  route: '/grayscale-pdf/',
  engine: 'ghostscript-wasm',
  offlineReady: true,
  keywords: ['grayscale', 'monochrome', 'black and white'],
  component: () => import('./GrayscalePdfTool'),
};
