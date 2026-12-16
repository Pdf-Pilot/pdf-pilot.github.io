import type { ToolDefinition } from '../types';

export const toolMeta: ToolDefinition = {
  id: 'verify-signature',
  name: 'Digital Signature Inspector (View Only)',
  nameHi: 'डिजिटल हस्ताक्षर जांच (केवल देखने के लिए)',
  description:
    'Inspect PDF cryptographic signature metadata, ByteRange coverage, and PKCS#7 payloads.',
  descriptionHi:
    'PDF डिजिटल हस्ताक्षर मेटाडेटा, ByteRange कवरेज और PKCS#7 जानकारी देखें।',
  category: 'security',
  icon: 'FileCheck',
  route: '/verify-pdf-signature/',
  engine: 'pdfjs',
  offlineReady: true,
  keywords: ['digital signature', 'pkcs7', 'certificate', 'verify'],
  component: () => import('./VerifySignatureTool'),
};
