export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 10 || exp === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exp]}`;
}

export function formatPercentDelta(before: number, after: number): string {
  if (before <= 0) return '0%';
  const delta = ((after - before) / before) * 100;
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(1)}%`;
}

export function stripPdfExt(filename: string): string {
  return filename.replace(/\.pdf$/i, '') || 'document';
}

export function ensurePdfExt(filename: string): string {
  return /\.pdf$/i.test(filename) ? filename : `${filename}.pdf`;
}
