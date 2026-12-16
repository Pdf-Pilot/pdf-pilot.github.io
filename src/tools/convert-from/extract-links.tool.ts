import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'extract-links',
  name: 'Extract Links',
  nameHi: 'लिंक निकालें',
  description:
    'Extract all hyperlink annotations and URLs found across PDF pages.',
  descriptionHi: 'PDF पेजों से सभी हाइपरलिंक और URL निकालें।',
  category: 'convert-from',
  icon: 'Link',
  route: '/extract-links-from-pdf/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['urls', 'hyperlinks', 'href', 'annotations'],
  component: () => import('./ExtractLinksTool'),
};
