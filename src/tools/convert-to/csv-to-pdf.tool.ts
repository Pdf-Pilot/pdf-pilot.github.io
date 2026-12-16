import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'csv-to-pdf',
  name: 'CSV / Table to PDF',
  nameHi: 'CSV / तालिका से PDF',
  description: 'Convert CSV or TSV tabular data into a paginated grid PDF.',
  descriptionHi: 'CSV या TSV डेटा को साफ़ तालिका के रूप में PDF में बदलें।',
  category: 'convert-to',
  icon: 'Table',
  route: '/csv-to-pdf/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['csv', 'tsv', 'table', 'spreadsheet'],
  component: () => import('./CsvToPdfTool'),
};
