import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'detect-fonts',
  name: 'Detect & List Fonts',
  nameHi: 'फ़ॉन्ट पहचानें और सूची देखें',
  description:
    'Detect all embedded and referenced fonts, subtypes, and encodings across a PDF.',
  descriptionHi:
    'PDF में प्रयुक्त सभी फ़ॉन्ट, उनके प्रकार और एम्बेडिंग स्थिति की पहचान करें।',
  category: 'ocr-smart',
  icon: 'Type',
  route: '/detect-pdf-fonts/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['detect fonts', 'font inspector', 'typeface'],
  component: () => import('../convert-from/ExtractFontsTool'),
};
