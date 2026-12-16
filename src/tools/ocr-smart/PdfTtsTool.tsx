import { useEffect, useState } from 'react';
import { Pause, Play, Square } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { usePdfFile } from '../../hooks/usePdfFile';
import { extractDocumentContent } from '../../utils/pdfExtract';
import { destroyPdfJsDocument, loadPdfJsDocument } from '../../utils/pdfjs';

export default function PdfTtsTool() {
  const { loaded, loading, loadError, loadFile, reset } =
    usePdfFile('pdf-tts');

  const [pagesText, setPagesText] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUri] = useState('');
  const [rate, setRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !voiceUri) {
        setVoiceUri(list[0].voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [voiceUri]);

  useEffect(() => {
    if (!loaded) {
      setPagesText([]);
      return;
    }
    let active = true;
    loadPdfJsDocument(loaded.bytes)
      .then(async (doc) => {
        try {
          const pages = await extractDocumentContent(doc);
          if (active) {
            setPagesText(pages.map((p) => p.text));
            setCurrentPage(1);
          }
        } finally {
          await destroyPdfJsDocument(doc);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
      window.speechSynthesis?.cancel();
    };
  }, [loaded]);

  const speakPage = (pageNum: number) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const text = pagesText[pageNum - 1];
    if (!text) return;
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = voices.find((v) => v.voiceURI === voiceUri);
    if (chosen) utter.voice = chosen;
    utter.rate = rate;
    utter.onend = () => {
      if (pageNum < pagesText.length) {
        const next = pageNum + 1;
        setCurrentPage(next);
        speakPage(next);
      } else {
        setSpeaking(false);
      }
    };
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <div className="space-y-6">
      {!supported && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Browser SpeechSynthesis API is not supported in this browser.
        </div>
      )}

      <FileDropzone
        selectedFiles={loaded ? [loaded.file] : []}
        onFiles={(files) => {
          window.speechSynthesis?.cancel();
          setSpeaking(false);
          void loadFile(files[0]);
        }}
        disabled={loading}
      />

      {loadError && (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          {loadError}
        </div>
      )}

      {loaded && pagesText.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              {loaded.file.name} — Page {currentPage} / {pagesText.length}
            </span>
            <button
              type="button"
              onClick={() => {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
                reset();
              }}
              className="text-xs text-slate-500 hover:text-rose-600"
            >
              Change file
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium">System Voice</span>
              <select
                value={voiceUri}
                onChange={(e) => setVoiceUri(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
              >
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium">Speed ({rate}×)</span>
              <input
                type="range"
                min={0.6}
                max={2}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="mt-2 w-full"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakPage(currentPage)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Play className="h-4 w-4" />
              {speaking ? 'Restart Page' : 'Play Read-Aloud'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.speechSynthesis.paused) {
                  window.speechSynthesis.resume();
                } else {
                  window.speechSynthesis.pause();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium dark:border-slate-700"
            >
              <Pause className="h-4 w-4" />
              Pause / Resume
            </button>
            <button
              type="button"
              onClick={() => {
                window.speechSynthesis.cancel();
                setSpeaking(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-rose-600 dark:border-slate-700"
            >
              <Square className="h-4 w-4" />
              Stop
            </button>
            <input
              type="number"
              min={1}
              max={pagesText.length}
              value={currentPage}
              onChange={(e) =>
                setCurrentPage(
                  Math.max(1, Math.min(pagesText.length, Number(e.target.value) || 1))
                )
              }
              className="ml-auto w-20 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="max-h-64 overflow-auto rounded-xl bg-slate-50 p-3 text-xs leading-relaxed dark:bg-slate-950">
            {pagesText[currentPage - 1] || '(No selectable text on this page)'}
          </div>
        </div>
      )}
    </div>
  );
}
