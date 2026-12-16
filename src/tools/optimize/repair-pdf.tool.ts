import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'repair-pdf',
  name: 'Repair Corrupted PDF',
  nameHi: 'खराब PDF ठीक करें',
  description:
    'Attempt structural recovery of damaged xref tables and broken PDF streams via QPDF.',
  descriptionHi:
    'QPDF की मदद से क्षतिग्रस्त xref तालिकाओं और टूटी हुई PDF फ़ाइलों को ठीक करने का प्रयास करें।',
  category: 'optimize',
  icon: 'Wrench',
  route: '/repair-pdf/',
  engine: 'qpdf-wasm',
  offlineReady: true,
  keywords: ['repair', 'fix', 'corrupt', 'recover', 'xref'],
  component: () => import('./RepairPdfTool'),
};
