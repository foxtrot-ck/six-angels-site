// The languages messages are translated into (gateway README "Translated messages").

export const LANGUAGES = [
  'en', 'de', 'fr', 'it', 'es', 'pt', 'ro', 'hu', 'pl', 'cs', 'sk', 'sl', 'hr', 'sr', 'bs', 'bg', 'mk', 'sq', 'el', 'tr',
  'uk', 'ru', 'nl', 'da', 'sv', 'nb', 'fi', 'et', 'lv', 'lt', 'ar', 'fa', 'he', 'hi', 'th', 'vi', 'id', 'tl', 'zh', 'ja', 'ko',
] as const;
export type Language = (typeof LANGUAGES)[number];

const SAME: Record<string, Language> = { no: 'nb', nn: 'nb', fil: 'tl', iw: 'he', in: 'id' };

/** "de-CH" → "de"; null for one we don't have */
export function languageOf(tag: unknown): Language | null {
  const base = typeof tag === 'string' ? tag.trim().toLowerCase().split(/[-_]/)[0]! : '';
  return LANGUAGES.find(l => l === (SAME[base] ?? base)) ?? null;
}

/** "German", in the words of the page */
export function languageName(language: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: 'language' }).of(language) ?? language;
  } catch {
    return language;
  }
}
