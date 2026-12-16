import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'page-numbers',
  name: 'Page Numbers',
  nameHi: 'पेज नंबर जोड़ें',
  description: 'Stamp clean page numbers in any corner or center with custom format.',
  descriptionHi: 'PDF के सभी पेजों पर किसी भी कोने या बीच में पेज नंबर जोड़ें।',
  category: 'edit',
  icon: 'ListOrdered',
  route: '/add-page-numbers-to-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['pagination', 'numbering', 'footer numbers'],
  component: () => import('./PageNumbersTool'),
};
