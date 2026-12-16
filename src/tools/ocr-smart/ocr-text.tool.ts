import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'ocr-text',
  name: 'OCR PDF to Text',
  nameHi: 'OCR से PDF का टेक्स्ट निकालें',
  description:
    'Extract text from scanned PDFs using Tesseract OCR with English, Hindi, and more.',
  descriptionHi:
    'स्कैन किए गए PDF से अंग्रेजी, हिंदी या अन्य भाषाओं में टेक्स्ट निकालें।',
  category: 'ocr-smart',
  icon: 'FileText',
  route: '/ocr-pdf-to-text/',
  engine: 'tesseract',
  offlineReady: false,
  keywords: ['ocr text', 'scanned pdf to txt', 'hindi ocr'],
  component: () => import('./OcrTextTool'),
};
