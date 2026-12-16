import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'black-and-white-pdf',
  name: 'Reduce to Black & White',
  nameHi: 'ब्लैक एंड व्हाइट में बदलें',
  description:
    'Convert PDF pages to high-contrast pure black & white (binarized) scans for crisp readability.',
  descriptionHi:
    'स्कैन किए गए दस्तावेज़ों को साफ़ हाई-कॉन्ट्रास्ट ब्लैक एंड व्हाइट PDF में बदलें।',
  category: 'optimize',
  icon: 'Contrast',
  route: '/black-and-white-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['threshold', 'monochrome', 'binarize', '1-bit', 'bw'],
  component: () => import('./BlackAndWhitePdfTool'),
};
