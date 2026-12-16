import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'remove-annotations',
  name: 'Remove Annotations',
  nameHi: 'एनोटेशन हटाएं',
  description:
    'Remove comments, highlights, sticky notes, links, and markup annotations from all pages.',
  descriptionHi:
    'सभी पेजों से टिप्पणियाँ, हाइलाइट्स, स्टिकी नोट्स और अन्य एनोटेशन हटाएं।',
  category: 'optimize',
  icon: 'Eraser',
  route: '/remove-pdf-annotations/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['strip comments', 'remove markup', 'clean annotations'],
  component: () => import('./RemoveAnnotationsTool'),
};
