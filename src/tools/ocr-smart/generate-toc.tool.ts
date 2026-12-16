import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'generate-toc',
  name: 'Table of Contents Generator',
  nameHi: 'विषय-सूची (TOC) जेनरेटर',
  description:
    'Detect headings or bookmarks and insert a clickable Table of Contents page at the front of your PDF.',
  descriptionHi:
    'शीर्षकों या बुकमार्क से PDF के पहले पेज पर क्लिक करने योग्य विषय-सूची जोड़ें।',
  category: 'ocr-smart',
  icon: 'ListTree',
  route: '/generate-pdf-table-of-contents/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['table of contents', 'toc', 'index', 'headings'],
  component: () => import('./GenerateTocTool'),
};
