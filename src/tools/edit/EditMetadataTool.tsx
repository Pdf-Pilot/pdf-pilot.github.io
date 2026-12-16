import { useEffect, useState } from 'react';
import { PDFDocument } from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

export default function EditMetadataTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('edit-metadata');
  const runner = useWorkerRunner<Uint8Array>();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [creator, setCreator] = useState('');
  const [producer, setProducer] = useState('');

  useEffect(() => {
    if (!loaded) return;
    PDFDocument.load(loaded.bytes)
      .then((doc) => {
        setTitle(doc.getTitle() ?? '');
        setAuthor(doc.getAuthor() ?? '');
        setSubject(doc.getSubject() ?? '');
        setKeywords(doc.getKeywords() ?? '');
        setCreator(doc.getCreator() ?? '');
        setProducer(doc.getProducer() ?? '');
      })
      .catch(() => {});
  }, [loaded]);

  const handleSave = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(40, 'Updating document metadata...');
      const doc = await PDFDocument.load(loaded.bytes);
      doc.setTitle(title);
      doc.setAuthor(author);
      doc.setSubject(subject);
      doc.setKeywords(
        keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      );
      doc.setCreator(creator);
      doc.setProducer(producer);
      return doc.save({ useObjectStreams: true });
    });
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => {
          runner.clearOutput();
          void loadFile(files[0]);
        }}
        disabled={runner.progress !== null}
      />

      {loaded && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">{loaded.file.name}</span>
            <button
              type="button"
              onClick={() => {
                reset();
                runner.clearOutput();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            {(
              [
                ['Title', title, setTitle],
                ['Author', author, setAuthor],
                ['Subject', subject, setSubject],
                ['Keywords (comma separated)', keywords, setKeywords],
                ['Creator', creator, setCreator],
                ['Producer', producer, setProducer],
              ] as const
            ).map(([label, val, setter]) => (
              <label key={label} className="space-y-1">
                <span className="font-medium">{label}</span>
                <input
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            ))}
          </div>

          <button
            type="button"
            disabled={runner.progress !== null}
            onClick={handleSave}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Save Metadata
          </button>
        </div>
      )}

      <ToolStatusArea
        loading={loading}
        loadError={loadError}
        progress={runner.progress}
        statusMsg={runner.statusMsg}
        onCancel={runner.cancel}
        error={runner.error}
        resultBytes={runner.result}
        resultFilename={
          loaded ? `${stripPdfExt(loaded.file.name)}-metadata.pdf` : 'metadata.pdf'
        }
      />
    </div>
  );
}
