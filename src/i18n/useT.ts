import { useAppState } from '../state/AppContext';
import { en, TranslationDict } from './en';
import { hi } from './hi';

export function formatStr(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return Object.entries(vars).reduce((acc, [key, val]) => {
    return acc.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
  }, template);
}

export function useT(): { t: TranslationDict; fmt: typeof formatStr; lang: 'en' | 'hi' } {
  const { language } = useAppState();
  const t = language === 'hi' ? hi : en;
  return { t, fmt: formatStr, lang: language };
}
