// The shape of the dating flavour's texts (words-*.ts), by the names the site's dictionaries have in
// lib/club-site/as-written.ts. A text left out is the site's own; one the site no longer has does not compile.
import type { GlowReportWords } from '@/clubs/six-angels/glow-report-words';
import type { GlowWords } from '@/clubs/six-angels/glow-words';
import type { AngelsWords } from '@/clubs/six-angels/words';
import type { EveningWords } from '@/components/club-site/evening/words';
import type { PhoneWords } from '@/components/club-site/phone/words';
import type { WordsName } from '@/lib/club-site/as-written';
import type { ClubStrings } from '@/lib/club-site/i18n';
import type { platformWords } from '@/lib/club-site/platform';

/** some of the texts: a list or a function is replaced whole */
type Some<T> = T extends (...args: never[]) => unknown ? T : T extends readonly unknown[] ? T : T extends object ? { [K in keyof T]?: Some<T[K]> } : T;

interface Dictionaries extends Record<WordsName, object> {
  angels: AngelsWords;
  evening: EveningWords;
  phone: PhoneWords;
  glow: GlowWords;
  'glow-report': GlowReportWords;
  strings: ClubStrings;
  platform: ReturnType<typeof platformWords>;
}

export type Said = Some<Dictionaries>;
