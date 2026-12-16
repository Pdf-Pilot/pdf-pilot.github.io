import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'background-color',
  name: 'Background Color',
  nameHi: 'पृष्ठभूमि रंग बदलें',
  description: 'Apply a solid background color tint behind every page in a PDF.',
  descriptionHi: 'PDF के प्रत्येक पेज के पीछे एक पृष्ठभूमि रंग जोड़ें।',
  category: 'edit',
  icon: 'Palette',
  route: '/change-pdf-background-color/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['background', 'tint', 'paper color'],
  component: () => import('./BackgroundColorTool'),
};
