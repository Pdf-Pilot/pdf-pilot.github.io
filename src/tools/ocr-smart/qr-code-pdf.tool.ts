import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'qr-code-pdf',
  name: 'QR Code Add & Read',
  nameHi: 'QR कोड जोड़ें और पढ़ें',
  description:
    'Generate and stamp QR codes onto a PDF, or scan and decode QR codes inside a PDF or image.',
  descriptionHi:
    'PDF में QR कोड जोड़ें या PDF और इमेज से QR कोड स्कैन करके पढ़ें।',
  category: 'ocr-smart',
  icon: 'QrCode',
  route: '/qr-code-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['qr code', 'scan qr', 'add qr', 'decode qr'],
  component: () => import('./QrCodePdfTool'),
};
