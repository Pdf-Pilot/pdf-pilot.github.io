import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'edit-hyperlinks',
  name: 'Add & Edit Hyperlinks',
  nameHi: 'हाइपरलिंक जोड़ें और संपादित करें',
  description: 'Inspect existing link annotations, remove them, or draw new clickable URL regions.',
  descriptionHi: 'मौजूदा लिंक देखें/हटाएं या नए क्लिक करने योग्य URL क्षेत्र जोड़ें।',
  category: 'edit',
  icon: 'Link',
  route: '/edit-pdf-hyperlinks/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['hyperlink', 'url', 'link annotation'],
  component: () => import('./EditHyperlinksTool'),
};
