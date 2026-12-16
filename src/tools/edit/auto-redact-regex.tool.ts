import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'auto-redact-regex',
  name: 'Auto-Redact by Regex',
  nameHi: 'Regex से स्वतः रिडैक्शन',
  description:
    'Automatically find and permanently redact emails, phone numbers, SSNs, or custom regex patterns.',
  descriptionHi:
    'ईमेल, फ़ोन नंबर, या कस्टम Regex पैटर्न को स्वतः खोजकर स्थायी रूप से रिडैक्ट करें।',
  category: 'edit',
  icon: 'ScanText',
  route: '/auto-redact-pdf-regex/',
  engine: 'pdf-lib',
  offlineReady: true,
  keywords: ['regex', 'email', 'phone', 'pii', 'auto redact'],
  component: () => import('./AutoRedactRegexTool'),
};
