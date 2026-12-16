import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  FileText,
  Languages,
  Moon,
  Scale,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useI18n } from '../i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { t, language } = useI18n();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <FileText className="h-5 w-5" />
              </span>
              <span>{t.appName}</span>
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 md:inline-flex dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.privacyShort}
            </span>
          </div>

          <nav
            aria-label="Global controls"
            className="flex items-center gap-2"
          >
            <Link
              to="/blog/"
              className="hidden rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Guides
            </Link>
            <Link
              to="/hi/"
              className="hidden rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 md:inline-flex dark:text-slate-300 dark:hover:bg-slate-800"
            >
              हिन्दी टूल्स
            </Link>
            <a
              href="https://khushwinder-dev.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Contact
            </a>
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.installApp}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              aria-label="Switch language"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{t.languageLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
              title={theme === 'dark' ? t.lightMode : t.darkMode}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-slate-800 dark:text-slate-200">
              {t.appName} — 100% Client-Side, Open Source (AGPL-3.0-or-later)
            </p>
            <p className="max-w-3xl leading-relaxed">{t.footerLicenseNotice}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link to="/blog/" className="hover:underline">
              Guides
            </Link>
            <Link to="/hi/" className="hover:underline">
              हिन्दी
            </Link>
            <Link to="/how-local-processing-works/" className="hover:underline">
              How It Works
            </Link>
            <Link to="/client-side-vs-server-pdf-tools/" className="hover:underline">
              Local vs Cloud
            </Link>
            <Link to="/about/" className="hover:underline">
              About
            </Link>
            <Link to="/privacy-policy/" className="hover:underline">
              Privacy
            </Link>
            <Link to="/terms/" className="hover:underline">
              Terms
            </Link>
            <a
              href="https://khushwinder-dev.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Contact
            </a>
            <Link
              to="/licenses/"
              className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              <Scale className="h-3.5 w-3.5" />
              {t.viewLicensesAndSource}
            </Link>
            <a
              href="https://github.com/ArtifexSoftware/ghostpdl"
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
            >
              Ghostscript Source
            </a>
            <a
              href="https://github.com/qpdf/qpdf"
              target="_blank"
              rel="noreferrer"
              className="hover:underline"
            >
              QPDF Source
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
