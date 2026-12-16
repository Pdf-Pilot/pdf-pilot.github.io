import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-docx',
  name: 'PDF to Basic DOCX',
  nameHi: 'PDF से बेसिक DOCX',
  description: 'Export extracted PDF text and headings into an editable .docx file.',
  descriptionHi: 'PDF टेक्स्ट को संपादन योग्य .docx (Word) फ़ाइल में बदलें।',
  category: 'convert-from',
  icon: 'FileType',
  route: '/pdf-to-word-docx/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['word', 'docx', 'document'],
  component: () => import('./PdfToDocxTool'),
};
