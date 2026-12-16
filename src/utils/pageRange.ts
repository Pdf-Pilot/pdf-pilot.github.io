/**
 * Parses a human page range string such as "1-3, 5, 8-10" into 1-based page numbers.
 * Preserves user order when `preserveOrder` is true, or deduplicates & sorts otherwise.
 */
export function parsePageRanges(
  input: string,
  totalPages: number,
  options: { preserveOrder?: boolean } = {}
): number[] {
  const trimmed = input.trim();
  if (!trimmed) return [];
  const result: number[] = [];
  const seen = new Set<number>();

  const parts = trimmed.split(/[\s,;]+/).filter(Boolean);
  for (const part of parts) {
    const match = /^(\d+)-(\d+)$/.exec(part);
    if (match) {
      const start = Number(match[1]);
      const end = Number(match[2]);
      if (start < 1 || end < 1) {
        throw new Error(`Invalid page range "${part}". Pages start at 1.`);
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (p <= totalPages) {
          if (options.preserveOrder || !seen.has(p)) {
            seen.add(p);
            result.push(p);
          }
        }
      }
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > totalPages) {
        throw new Error(`Page ${p} is out of range (1-${totalPages}).`);
      }
      if (options.preserveOrder || !seen.has(p)) {
        seen.add(p);
        result.push(p);
      }
    } else {
      throw new Error(`Invalid page token "${part}". Use numbers and ranges like 1-3, 5.`);
    }
  }

  return options.preserveOrder ? result : result.sort((a, b) => a - b);
}

/**
 * Formats an array of 1-based page numbers into compact range notation like "1-3, 5".
 */
export function formatPageRanges(pages: number[]): string {
  if (pages.length === 0) return '';
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const segments: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    if (cur === prev + 1) {
      prev = cur;
    } else {
      segments.push(start === prev ? `${start}` : `${start}-${prev}`);
      start = cur;
      prev = cur;
    }
  }
  segments.push(start === prev ? `${start}` : `${start}-${prev}`);
  return segments.join(', ');
}
