import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'markdown-to-pdf',
  name: 'Markdown to PDF',
  nameHi: 'Markdown से PDF',
  description: 'Convert Markdown (.md) headings, lists, and code blocks into a clean PDF.',
  descriptionHi: 'Markdown (.md) शीर्षकों, सूचियों और कोड ब्लॉक को PDF में बदलें।',
  category: 'convert-to',
  icon: 'Code',
  route: '/markdown-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['md to pdf', 'markdown', 'readme'],
  component: () => import('./MarkdownToPdfTool'),
};
