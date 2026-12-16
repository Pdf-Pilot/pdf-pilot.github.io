import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-roundtrip',
  name: 'PDF → Images → PDF Round-Trip',
  nameHi: 'PDF → इमेज → PDF राउंड-ट्रिप',
  description:
    'Rebuild a PDF by rendering each page to a clean image and re-packaging into a fresh PDF (strips scripts, fonts, and hidden objects).',
  descriptionHi:
    'प्रत्येक पेज को इमेज में बदलकर एक नई, स्वच्छ PDF फ़ाइल बनाएं।',
  category: 'utilities',
  icon: 'FileOutput',
  route: '/pdf-images-roundtrip/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['roundtrip', 'flatten', 'clean pdf', 'sanitize visually'],
  component: () => import('../optimize/RasterizePdfTool'),
};
