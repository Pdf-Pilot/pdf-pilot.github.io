import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'text-to-pdf',
  name: 'Text to PDF',
  nameHi: 'टेक्स्ट से PDF',
  description: 'Convert plain text (.txt) or pasted text into a paginated PDF.',
  descriptionHi: 'सादे टेक्स्ट (.txt) या पेस्ट किए गए टेक्स्ट को PDF में बदलें।',
  category: 'convert-to',
  icon: 'FileText',
  route: '/text-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['txt to pdf', 'plain text', 'notes'],
  component: () => import('./TextToPdfTool'),
};
