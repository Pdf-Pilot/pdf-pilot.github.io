import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-svg',
  name: 'PDF to SVG',
  nameHi: 'PDF से SVG',
  description:
    'Export each PDF page as an SVG file with selectable text and crisp graphics.',
  descriptionHi:
    'प्रत्येक PDF पेज को चयन-योग्य टेक्स्ट और ग्राफ़िक्स के साथ SVG फ़ाइल के रूप में सहेजें।',
  category: 'convert-from',
  icon: 'Shapes',
  route: '/pdf-to-svg/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['svg', 'vector', 'scalable'],
  component: () => import('./PdfToSvgTool'),
};
