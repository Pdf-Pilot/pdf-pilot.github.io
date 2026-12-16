export const LARGE_FILE_THRESHOLD_BYTES = 35 * 1024 * 1024; // 35 MB

export function isLargeFile(size: number): boolean {
  return size >= LARGE_FILE_THRESHOLD_BYTES;
}

export function releaseCanvas(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  canvas.width = 0;
  canvas.height = 0;
}

export function isOutOfMemoryError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? `${error.name} ${error.message}`.toLowerCase()
      : String(error).toLowerCase();
  return (
    msg.includes('out of memory') ||
    msg.includes('oom') ||
    msg.includes('cannot enlarge memory') ||
    msg.includes('allocation failed') ||
    msg.includes('array buffer allocation') ||
    (error instanceof RangeError && msg.includes('memory'))
  );
}

export function formatFriendlyError(error: unknown, oomFallback: string): string {
  if (isOutOfMemoryError(error)) {
    return oomFallback;
  }
  if (error instanceof Error) {
    return error.message || 'An unexpected error occurred.';
  }
  return String(error || 'An unexpected error occurred.');
}
