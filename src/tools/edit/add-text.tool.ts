import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'add-text',
  name: 'Add Text to PDF',
  nameHi: 'PDF में टेक्स्ट जोड़ें',
  description: 'Click anywhere on a PDF page to add custom text with color and size.',
  descriptionHi: 'PDF पेज पर कहीं भी रंग और आकार के साथ टेक्स्ट जोड़ें।',
  category: 'edit',
  icon: 'Type',
  route: '/add-text-to-pdf/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['type text', 'annotate', 'label'],
  component: () => import('./AddTextTool'),
};
