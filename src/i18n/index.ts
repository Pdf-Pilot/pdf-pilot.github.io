import { useAppStore } from '../store/useAppStore';
import { en } from './en';
import { hi } from './hi';

export function useI18n() {
  const language = useAppStore((s) => s.language);
  const t = language === 'hi' ? hi : en;
  return { t, language };
}
