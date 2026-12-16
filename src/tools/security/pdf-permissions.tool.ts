import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'pdf-permissions',
  name: 'Set PDF Permissions',
  nameHi: 'PDF अनुमतियाँ सेट करें',
  description: 'Restrict printing, copying text, and editing permissions via QPDF AES-256.',
  descriptionHi: 'प्रिंटिंग, कॉपी और संपादन की अनुमतियाँ नियंत्रित करें।',
  category: 'security',
  icon: 'FileKey2',
  route: '/set-pdf-permissions/',
  engine: 'qpdf-wasm',
  offlineReady: true,
  keywords: ['permissions', 'print', 'copy', 'restrict'],
  component: () => import('./PdfPermissionsTool'),
};
