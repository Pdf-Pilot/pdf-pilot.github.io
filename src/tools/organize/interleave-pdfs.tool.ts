import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'interleave-pdfs',
  name: 'Interleave / Alternate Merge',
  nameHi: 'दो PDF इंटरलीव करें',
  description:
    'Alternate pages from two PDFs (ideal for odd and even scanned stacks).',
  descriptionHi:
    'दो PDF फ़ाइलों के पेजों को बारी-बारी से जोड़ें (विषम और सम स्कैन किए गए पेजों के लिए)।',
  category: 'organize',
  icon: 'Layers',
  route: '/interleave-pdf-pages/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['alternate', 'odd even', 'duplex scan', 'collate'],
  component: () => import('./InterleavePdfsTool'),
};
