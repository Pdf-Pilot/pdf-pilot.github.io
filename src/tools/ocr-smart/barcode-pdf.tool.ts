import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'barcode-pdf',
  name: 'Add Barcode to PDF',
  nameHi: 'PDF में बारकोड जोड़ें',
  description:
    'Generate CODE128, EAN13, UPC, or CODE39 barcodes and stamp them onto PDF pages.',
  descriptionHi:
    'CODE128, EAN13, UPC या CODE39 बारकोड बनाकर PDF पेज पर जोड़ें।',
  category: 'ocr-smart',
  icon: 'Barcode',
  route: '/add-barcode-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['barcode', 'code128', 'ean13', 'upc', 'label'],
  component: () => import('./BarcodePdfTool'),
};
