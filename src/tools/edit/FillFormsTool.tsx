import { useEffect, useState } from 'react';
import {
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
} from '@cantoo/pdf-lib';
import { FileDropzone } from '../../components/FileDropzone';
import { ToolStatusArea } from '../../components/ToolStatusArea';
import { usePdfFile } from '../../hooks/usePdfFile';
import { useWorkerRunner } from '../../hooks/useWorkerRunner';
import { stripPdfExt } from '../../utils/format';

interface FormFieldInfo {
  name: string;
  kind: 'text' | 'checkbox' | 'dropdown' | 'radio' | 'optionlist';
  value: string | boolean;
  options?: string[];
}

export default function FillFormsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('fill-forms');
  const runner = useWorkerRunner<Uint8Array>();

  const [fields, setFields] = useState<FormFieldInfo[]>([]);
  const [flatten, setFlatten] = useState(false);

  useEffect(() => {
    if (!loaded) {
      setFields([]);
      return;
    }
    PDFDocument.load(loaded.bytes)
      .then((doc) => {
        const form = doc.getForm();
        const list: FormFieldInfo[] = [];
        for (const f of form.getFields()) {
          const name = f.getName();
          if (f instanceof PDFTextField) {
            list.push({ name, kind: 'text', value: f.getText() ?? '' });
          } else if (f instanceof PDFCheckBox) {
            list.push({ name, kind: 'checkbox', value: f.isChecked() });
          } else if (f instanceof PDFDropdown) {
            list.push({
              name,
              kind: 'dropdown',
              value: f.getSelected()[0] ?? '',
              options: f.getOptions(),
            });
          } else if (f instanceof PDFRadioGroup) {
            list.push({
              name,
              kind: 'radio',
              value: f.getSelected() ?? '',
              options: f.getOptions(),
            });
          } else if (f instanceof PDFOptionList) {
            list.push({
              name,
              kind: 'optionlist',
              value: f.getSelected()[0] ?? '',
              options: f.getOptions(),
            });
          }
        }
        setFields(list);
      })
      .catch(() => setFields([]));
  }, [loaded]);

  const handleSave = async () => {
    if (!loaded) return;
    await runner.runAsync(async (onProgress) => {
      onProgress(35, 'Updating PDF form fields...');
      const doc = await PDFDocument.load(loaded.bytes);
      const form = doc.getForm();

      for (const item of fields) {
        try {
          if (item.kind === 'text') {
            form
              .getTextField(item.name)
              .setText(String(item.value).replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '?'));
          } else if (item.kind === 'checkbox') {
            const cb = form.getCheckBox(item.name);
            if (item.value) cb.check();
            else cb.uncheck();
          } else if (item.kind === 'dropdown' && item.value) {
            form.getDropdown(item.name).select(String(item.value));
          } else if (item.kind === 'radio' && item.value) {
            form.getRadioGroup(item.name).select(String(item.value));
          } else if (item.kind === 'optionlist' && item.value) {
            form.getOptionList(item.name).select(String(item.value));
          }
        } catch {
          // Ignore individual field update errors
        }
      }

      if (flatten) {
        form.flatten();
      }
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
            <span className="text-sm font-semibold">
              {loaded.file.name} — {fields.length} form field(s) found
            </span>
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

          {fields.length === 0 ? (
            <p className="text-xs text-slate-500">
              This PDF contains no interactive AcroForm fields. You can use &ldquo;Create Form Fields&rdquo; or &ldquo;Add Text&rdquo; to annotate it.
            </p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((f, idx) => (
                  <div
                    key={f.name}
                    className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700"
                  >
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {f.name} ({f.kind})
                      </span>
                      {f.kind === 'checkbox' ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={Boolean(f.value)}
                            onChange={(e) =>
                              setFields((prev) =>
                                prev.map((x, i) =>
                                  i === idx ? { ...x, value: e.target.checked } : x
                                )
                              )
                            }
                            className="h-4 w-4 rounded"
                          />
                          <span className="text-xs">Checked</span>
                        </div>
                      ) : f.options ? (
                        <select
                          value={String(f.value)}
                          onChange={(e) =>
                            setFields((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, value: e.target.value } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                        >
                          <option value="">-- Select --</option>
                          {f.options.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={String(f.value)}
                          onChange={(e) =>
                            setFields((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, value: e.target.value } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950"
                        />
                      )}
                    </label>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={flatten}
                  onChange={(e) => setFlatten(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Flatten form fields after filling (make read-only)
              </label>

              <button
                type="button"
                disabled={runner.progress !== null}
                onClick={handleSave}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Save Filled PDF
              </button>
            </>
          )}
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
          loaded ? `${stripPdfExt(loaded.file.name)}-filled.pdf` : 'filled.pdf'
        }
      />
    </div>
  );
}
