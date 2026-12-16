import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'watermark',
  name: 'Watermark PDF (Text / Image)',
  nameHi: 'वॉटरमार्क जोड़ें',
  description: 'Add customizable text or image watermarks across PDF pages.',
  descriptionHi: 'PDF पेजों पर टेक्स्ट या इमेज वॉटरमार्क जोड़ें।',
  category: 'edit',
  icon: 'Droplets',
  route: '/watermark-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['watermark', 'confidential', 'logo', 'opacity'],
  component: () => import('./WatermarkTool'),
};
