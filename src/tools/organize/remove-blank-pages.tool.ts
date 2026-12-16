import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'remove-blank-pages',
  name: 'Auto-Remove Blank Pages',
  nameHi: 'खाली पेज स्वतः हटाएं',
  description:
    'Automatically detect and remove blank or near-blank pages from scanned PDFs.',
  descriptionHi:
    'स्कैन किए गए PDF से खाली या लगभग खाली पेजों को स्वतः पहचानकर हटाएं।',
  category: 'organize',
  icon: 'Sparkles',
  route: '/remove-blank-pages-from-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['blank page', 'empty', 'clean scan', 'auto remove'],
  component: () => import('./RemoveBlankPagesTool'),
};
