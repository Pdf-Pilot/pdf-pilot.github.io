import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'page-thumbnails',
  name: 'Page Thumbnails Grid',
  nameHi: 'पेज थंबनेल ग्रिड',
  description: 'Preview all PDF pages as a responsive thumbnail grid and export thumbnails.',
  descriptionHi: 'सभी PDF पेजों को थंबनेल ग्रिड में देखें और इमेज के रूप में सहेजें।',
  category: 'utilities',
  icon: 'LayoutGrid',
  route: '/pdf-page-thumbnails/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['thumbnails', 'overview', 'preview pages'],
  component: () => import('./PageThumbnailsTool'),
};
