import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'camera-to-pdf',
  name: 'Scan to PDF (Camera)',
  nameHi: 'कैमरे से PDF स्कैन करें',
  description:
    'Capture document pages directly from your device camera and export a multi-page PDF.',
  descriptionHi:
    'अपने डिवाइस के कैमरे से दस्तावेज़ों की फ़ोटो खींचें और मल्टी-पेज PDF बनाएं।',
  category: 'ocr-smart',
  icon: 'Camera',
  route: '/scan-to-pdf-camera/',
  engine: 'browser',
  offlineReady: true,
  keywords: ['camera', 'scan', 'webcam', 'capture'],
  component: () => import('./CameraToPdfTool'),
};
