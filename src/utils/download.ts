export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function downloadBytes(
  bytes: Uint8Array | ArrayBuffer,
  filename: string,
  mimeType = 'application/pdf'
): void {
  const buffer: ArrayBuffer =
    bytes instanceof Uint8Array
      ? (bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ) as ArrayBuffer)
      : bytes.slice(0);
  const blob = new Blob([buffer], { type: mimeType });
  downloadBlob(blob, filename);
}
