import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { useAppStore } from '../../store/useAppStore';
import { formatBytes } from '../../utils/format';

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function FileChecksumTool() {
  const recordRecentFile = useAppStore((s) => s.recordRecentFile);
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<{
    sha256: string;
    sha384: string;
    sha512: string;
  } | null>(null);
  const [expected, setExpected] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setFile(f);
    recordRecentFile(f.name, f.size, 'file-checksum');
    const buf = await f.arrayBuffer();
    const [d256, d384, d512] = await Promise.all([
      crypto.subtle.digest('SHA-256', buf),
      crypto.subtle.digest('SHA-384', buf),
      crypto.subtle.digest('SHA-512', buf),
    ]);
    setHashes({
      sha256: toHex(d256),
      sha384: toHex(d384),
      sha512: toHex(d512),
    });
  };

  const normalizedExpected = expected.trim().toLowerCase();
  const matches =
    Boolean(normalizedExpected) &&
    Boolean(hashes) &&
    (hashes!.sha256 === normalizedExpected ||
      hashes!.sha384 === normalizedExpected ||
      hashes!.sha512 === normalizedExpected);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="*/*"
        selectedFiles={file ? [file] : []}
        onFiles={handleFile}
        label="Drop any PDF or file to calculate SHA-256 checksum"
      />

      {file && hashes && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold">
            {file.name} ({formatBytes(file.size)})
          </p>

          {(
            [
              ['SHA-256', hashes.sha256],
              ['SHA-384', hashes.sha384],
              ['SHA-512', hashes.sha512],
            ] as const
          ).map(([label, val]) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{label}</span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(val);
                    setCopiedKey(label);
                    setTimeout(() => setCopiedKey(null), 1400);
                  }}
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                >
                  {copiedKey === label ? (
                    <>
                      <Check className="h-3 w-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>
              <p className="break-all rounded-xl bg-slate-50 p-2.5 font-mono text-xs dark:bg-slate-950">
                {val}
              </p>
            </div>
          ))}

          <div className="space-y-1.5 pt-2 text-sm">
            <label className="font-medium">Compare against expected hash</label>
            <input
              type="text"
              value={expected}
              onChange={(e) => setExpected(e.target.value)}
              placeholder="Paste expected SHA-256/384/512 hex..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            {normalizedExpected && (
              <p
                className={`text-xs font-semibold ${
                  matches ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {matches ? '✓ Checksum matches!' : '✗ Checksum does not match.'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
