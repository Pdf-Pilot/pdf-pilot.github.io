import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'resize-pages',
  name: 'Resize Page Size',
  nameHi: 'पेज आकार बदलें',
  description: 'Convert PDF pages to A4, Letter, Legal, A3, A5, or custom dimensions.',
  descriptionHi: 'PDF पेजों को A4, Letter, Legal, A3, A5 या कस्टम आकार में बदलें।',
  category: 'organize',
  icon: 'Maximize2',
  route: '/resize-pdf-pages/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['paper size', 'a4', 'letter', 'scale'],
  component: () => import('./ResizePagesTool'),
};
