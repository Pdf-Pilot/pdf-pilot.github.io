import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-to-csv',
  name: 'PDF to CSV',
  nameHi: 'PDF से CSV',
  description: 'Extract simple tabular rows and columns from text positions into CSV.',
  descriptionHi: 'टेक्स्ट पोज़िशन से सरल तालिकाओं को CSV फ़ाइल में निकालें।',
  category: 'convert-from',
  icon: 'Table',
  route: '/pdf-to-csv/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['table', 'spreadsheet', 'csv', 'excel'],
  component: () => import('./PdfToCsvTool'),
};
