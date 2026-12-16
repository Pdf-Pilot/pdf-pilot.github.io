import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

interface InspectedSignature {
  id: string;
  signerName: string;
  reason: string;
  signingTime: string;
  subFilter: string;
  byteRange: number[];
  coversFullFile: boolean;
  signedDataSha256: string;
  pkcs7Bytes: number;
}

export default function VerifySignatureTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('verify-signature');
  const runner = useWorkerRunner<InspectedSignature[]>();
  const [checked, setChecked] = useState(false);

  const handleInspect = async () => {
    if (!loaded) return;
    setChecked(false);
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Reading PDF signature dictionaries...');
      const doc = await loadPdfJsDocument(loaded.bytes);
      try {
        const sigs = (await doc.getSignatures()) as any[] | null;
        if (!sigs || sigs.length === 0) {
          setChecked(true);
          return [];
        }

        const out: InspectedSignature[] = [];
        for (const sig of sigs) {
          const id = String(sig.id || '');
          const dataObj = id ? await doc.getSignatureData(id) : null;
          let sha = 'Unavailable';
          if (dataObj?.data?.length) {
            const totalLen = dataObj.data.reduce((a, b) => a + b.byteLength, 0);
            const merged = new Uint8Array(totalLen);
            let off = 0;
            for (const chunk of dataObj.data) {
              merged.set(chunk, off);
              off += chunk.byteLength;
            }
            const digest = await crypto.subtle.digest('SHA-256', merged);
            sha = Array.from(new Uint8Array(digest))
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('');
          }

          const br: number[] = Array.isArray(sig.byteRange) ? sig.byteRange : [];
          const coversFullFile =
            br.length === 4 && br[2] + br[3] === loaded.bytes.byteLength;

          out.push({
            id,
            signerName: String(sig.signerName || 'Unknown Signer'),
            reason: String(sig.reason || '—'),
            signingTime: String(sig.signingTime || '—'),
            subFilter: String(sig.subFilter || '—'),
            byteRange: br,
            coversFullFile,
            signedDataSha256: sha,
            pkcs7Bytes: dataObj?.pkcs7?.byteLength ?? 0,
          });
        }
        setChecked(true);
        return out;
      } finally {
        await destroyPdfJsDocument(doc);
      }
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => {
          setChecked(false);
          runner.clearOutput();
          void loadFile(files[0]);
        }}
        disabled={runner.progress !== null}
      />

      {loaded && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-sm font-semibold">{loaded.file.name}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                reset();
                setChecked(false);
                runner.clearOutput();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
            <button
              type="button"
              disabled={runner.progress !== null}
              onClick={handleInspect}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Inspect Digital Signatures
            </button>
          </div>
        </div>
      )}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
      />

      {checked && runner.result && (
        <div className="space-y-3">
          {runner.result.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              No cryptographic digital signatures were found in this PDF.
            </div>
          ) : (
            runner.result.map((s, idx) => (
              <div
                key={s.id || idx}
                className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 text-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-5 w-5" />
                  <span>Signature #{idx + 1}: {s.signerName}</span>
                </div>
                <dl className="grid gap-2 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-400">SubFilter</dt>
                    <dd className="font-mono">{s.subFilter}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Signing Time</dt>
                    <dd>{s.signingTime}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Reason</dt>
                    <dd>{s.reason}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">ByteRange Coverage</dt>
                    <dd>
                      {s.coversFullFile
                        ? 'Covers entire document up to EOF'
                        : `Partial (${s.byteRange.join(', ')})`}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-slate-400">
                      Signed Byte-Range SHA-256 ({s.pkcs7Bytes} bytes PKCS#7 CMS)
                    </dt>
                    <dd className="break-all font-mono">{s.signedDataSha256}</dd>
                  </div>
                </dl>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-950">
                  View-only inspection: root CA trust-store validation and CRL/OCSP revocation checks require online certificate authorities and are not performed offline.
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
