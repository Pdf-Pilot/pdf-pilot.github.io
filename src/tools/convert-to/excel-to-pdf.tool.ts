import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'excel-to-pdf',
  name: 'Excel to PDF',
  nameHi: 'Excel से PDF',
  description: 'Not available offline — Excel (.xlsx) formulas and print layout require a native engine.',
  descriptionHi: 'ऑफ़लाइन उपलब्ध नहीं — Excel (.xlsx) के लिए नेटिव ऑफिस इंजन आवश्यक है।',
  category: 'convert-to',
  icon: 'FileSpreadsheet',
  route: '/excel-to-pdf/',
  engine: 'unavailable',
  offlineReady: false,
  unavailableOffline: true,
  keywords: ['xlsx', 'xls', 'excel', 'spreadsheet'],
  component: () => import('./ExcelToPdfTool'),
};
