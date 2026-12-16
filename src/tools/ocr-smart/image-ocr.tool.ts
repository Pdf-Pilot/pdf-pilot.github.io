import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'image-ocr',
  name: 'Image Text Extraction (OCR)',
  nameHi: 'इमेज से टेक्स्ट निकालें (OCR)',
  description:
    'Extract printed text from JPG, PNG, WebP, or BMP photos offline with English & Hindi OCR.',
  descriptionHi:
    'JPG, PNG, WebP या BMP इमेजों से अंग्रेजी व हिंदी में टेक्स्ट निकालें।',
  category: 'ocr-smart',
  icon: 'Languages',
  route: '/image-to-text-ocr/',
  engine: 'tesseract',
  offlineReady: false,
  keywords: ['image to text', 'photo ocr', 'screenshot ocr', 'hindi'],
  component: () => import('./ImageOcrTool'),
};
