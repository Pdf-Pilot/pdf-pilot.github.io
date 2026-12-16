import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'compare-sizes',
  name: 'Compare PDF File Sizes',
  nameHi: 'PDF फ़ाइल आकार की तुलना करें',
  description:
    'Compare file sizes, page counts, and average KB/page across multiple PDF versions.',
  descriptionHi:
    'कई PDF संस्करणों के फ़ाइल आकार, पेज संख्या और औसत KB/पेज की तुलना करें।',
  category: 'utilities',
  icon: 'Gauge',
  route: '/compare-pdf-file-sizes/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['file size', 'compare sizes', 'before after', 'benchmark'],
  component: () => import('./CompareSizesTool'),
};
