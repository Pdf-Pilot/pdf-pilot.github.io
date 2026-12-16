import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'compress-pdf',
  name: 'Compress PDF',
  nameHi: 'PDF कंप्रेस करें',
  description:
    'Reduce PDF file size using Ghostscript WebAssembly presets (Screen, eBook, Printer) or custom DPI.',
  descriptionHi:
    'Ghostscript WebAssembly प्रीसेट (Screen, eBook, Printer) या कस्टम DPI से PDF का आकार कम करें।',
  category: 'optimize',
  icon: 'Minimize2',
  route: '/compress-pdf/',
  engine: 'ghostscript-wasm',
  popular: true,
  offlineReady: true,
  keywords: ['reduce size', 'shrink', 'optimize', 'ghostscript'],
  component: () => import('./CompressPdfTool'),
};
