import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-info',
  name: 'PDF Info Viewer',
  nameHi: 'PDF जानकारी व्यूअर',
  description:
    'Inspect PDF version, producer, page dimensions, encryption, tagged accessibility status, and metadata.',
  descriptionHi:
    'PDF संस्करण, निर्माता, पेज आकार, एन्क्रिप्शन और टैग स्थिति की पूरी जानकारी देखें।',
  category: 'utilities',
  icon: 'Info',
  route: '/pdf-metadata-info-viewer/',
  engine: 'pdfjs',
  popular: true,
  offlineReady: true,
  keywords: ['info', 'metadata', 'version', 'tagged', 'encryption', 'properties'],
  component: () => import('./PdfInfoTool'),
};
