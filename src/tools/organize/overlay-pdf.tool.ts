import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'overlay-pdf',
  name: 'Overlay PDF',
  nameHi: 'PDF ओवरले करें',
  description:
    'Overlay or stamp one PDF (e.g., letterhead or template) onto another PDF.',
  descriptionHi:
    'एक PDF (जैसे लेटरहेड या टेम्पलेट) को दूसरे PDF के ऊपर ओवरले करें।',
  category: 'organize',
  icon: 'Combine',
  route: '/overlay-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['letterhead', 'stamp pdf', 'superimpose', 'background pdf'],
  component: () => import('./OverlayPdfTool'),
};
