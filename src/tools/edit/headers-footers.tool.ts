import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'headers-footers',
  name: 'Headers & Footers',
  nameHi: 'हेडर और फुटर जोड़ें',
  description:
    'Add custom left, center, and right headers and footers with {page}, {total}, and {date} tokens.',
  descriptionHi:
    '{page}, {total} और {date} के साथ PDF में हेडर और फुटर जोड़ें।',
  category: 'edit',
  icon: 'AlignCenter',
  route: '/add-headers-footers-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['header', 'footer', 'running text'],
  component: () => import('./HeadersFootersTool'),
};
