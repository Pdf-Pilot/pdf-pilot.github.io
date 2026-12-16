import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'file-checksum',
  name: 'File Checksum (SHA-256)',
  nameHi: 'फ़ाइल चेकसम (SHA-256)',
  description:
    'Compute cryptographic SHA-256, SHA-384, and SHA-512 hashes of any file locally.',
  descriptionHi:
    'ब्राउज़र में किसी भी फ़ाइल का SHA-256, SHA-384 और SHA-512 हैश निकालें और सत्यापित करें।',
  category: 'security',
  icon: 'Fingerprint',
  route: '/pdf-sha256-checksum/',
  engine: 'browser',
  offlineReady: true,
  keywords: ['sha256', 'hash', 'checksum', 'verify integrity'],
  component: () => import('./FileChecksumTool'),
};
