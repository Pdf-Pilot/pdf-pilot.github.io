import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'ocr-pdf',
  name: 'OCR to Searchable PDF',
  nameHi: 'OCR से खोजने योग्य PDF',
  description:
    'Recognize text in scanned PDFs (English, Hindi & more) and embed a searchable PDF text layer.',
  descriptionHi:
    'स्कैन किए गए PDF (अंग्रेजी, हिंदी आदि) में OCR चलाकर खोजने योग्य PDF बनाएं।',
  category: 'ocr-smart',
  icon: 'ScanText',
  route: '/ocr-pdf/',
  engine: 'tesseract',
  popular: true,
  offlineReady: false,
  keywords: ['ocr', 'searchable pdf', 'hindi', 'english', 'scan'],
  component: () => import('./OcrPdfTool'),
};
