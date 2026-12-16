import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'linearize-pdf',
  name: 'Linearize PDF (Fast Web View)',
  nameHi: 'PDF लीनियराइज़ करें (फास्ट वेब व्यू)',
  description:
    'Optimize PDF structure for Fast Web View streaming using QPDF WebAssembly.',
  descriptionHi:
    'QPDF WebAssembly से तेज़ वेब लोडिंग (Fast Web View) के लिए PDF को लीनियराइज़ करें।',
  category: 'optimize',
  icon: 'Zap',
  route: '/linearize-pdf/',
  engine: 'qpdf-wasm',
  offlineReady: true,
  keywords: ['linearize', 'fast web view', 'streaming'],
  component: () => import('./LinearizePdfTool'),
};
