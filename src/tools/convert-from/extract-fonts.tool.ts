import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'extract-fonts',
  name: 'Extract Fonts List',
  nameHi: 'फ़ॉन्ट सूची निकालें',
  description: 'Inspect and export all fonts referenced across a PDF document.',
  descriptionHi: 'PDF में प्रयुक्त सभी फ़ॉन्ट की सूची देखें और निर्यात करें।',
  category: 'convert-from',
  icon: 'Type',
  route: '/extract-pdf-fonts/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['fonts', 'typography', 'embedded fonts'],
  component: () => import('./ExtractFontsTool'),
};
