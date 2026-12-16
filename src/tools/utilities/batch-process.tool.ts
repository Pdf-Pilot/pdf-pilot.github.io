import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'batch-process',
  name: 'Batch Mode (Process Many PDFs)',
  nameHi: 'बैच मोड (कई PDF एक साथ)',
  description:
    'Apply compress, rotate, watermark, sanitize, linearize, grayscale, or password protection to many PDFs and download a ZIP.',
  descriptionHi:
    'एक साथ कई PDF पर कंप्रेस, रोटेट, वॉटरमार्क, पासवर्ड या लीनियराइज़ लागू करके ZIP डाउनलोड करें।',
  category: 'utilities',
  icon: 'Files',
  route: '/batch-process-pdfs/',
  engine: 'pdf-lib',
  popular: true,
  offlineReady: true,
  keywords: ['batch', 'bulk', 'multiple files', 'zip'],
  component: () => import('./BatchProcessTool'),
};
