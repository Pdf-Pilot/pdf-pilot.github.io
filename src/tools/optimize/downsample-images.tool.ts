import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'downsample-images',
  name: 'Downsample Images',
  nameHi: 'इमेज रिज़ॉल्यूशन कम करें',
  description:
    'Downsample high-DPI images inside a PDF to a target DPI while keeping vector text sharp.',
  descriptionHi:
    'वेक्टर टेक्स्ट को साफ़ रखते हुए PDF के अंदर की इमेजों का DPI कम करें।',
  category: 'optimize',
  icon: 'SlidersHorizontal',
  route: '/downsample-pdf-images/',
  engine: 'ghostscript-wasm',
  offlineReady: true,
  keywords: ['downsample', 'dpi', 'shrink images', 'ghostscript'],
  component: () => import('./DownsampleImagesTool'),
};
