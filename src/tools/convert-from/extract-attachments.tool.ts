import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'extract-attachments',
  name: 'Extract Embedded Attachments',
  nameHi: 'अटैचमेंट निकालें',
  description: 'Extract embedded files and attachments stored inside a PDF.',
  descriptionHi: 'PDF में एम्बेडेड फ़ाइलें और अटैचमेंट निकालें।',
  category: 'convert-from',
  icon: 'FolderArchive',
  route: '/extract-pdf-attachments/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['attachments', 'embedded files', 'portfolio'],
  component: () => import('./ExtractAttachmentsTool'),
};
