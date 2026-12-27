// The entry screen of a club deployment, mounted once by the chrome on every page: the club's intro lines before its
// home (pitch setting "intro", clubs/<id>/intro.ts) and the age question with the language choice (always, until
// answered; lib/club-site/locale.ts). This server part reads what the visitor has already answered; club-intro.tsx
// plays it.
import { CLUB_ART, artAlt, artSrc, artSrcSet } from '@/clubs/art';
import { CLUB_INTROS } from '@/clubs/intros';
import { clubAgePassed, clubLocaleChosen } from '@/lib/club-site/locale';
import type { AppliedConfig } from '@/lib/club-site/settings-schema';
import { ClubIntro } from './club-intro';
import { isSandbox } from '@/lib/realm';
import { introBoot } from './intro-boot';

const plays = (config: AppliedConfig) => config.pitch.intro && config.pitch.home === 'own' && Boolean(CLUB_INTROS[config.id]);

/** the women shown are invented: a pitch, or any site that reads the sandbox */
const invented = (config: AppliedConfig) => isSandbox() || Boolean(config.exampleProfiles);

/** first in <body>: before anything is drawn, a tab that is about to see the entry screen gets its cover */
export async function ClubEntryBoot({ config }: { config: AppliedConfig }) {
  return <script dangerouslySetInnerHTML={{ __html: introBoot(!(await clubAgePassed(invented(config))), plays(config)) }} />;
}

export async function ClubEntry({ config, locale }: { config: AppliedConfig; locale: string }) {
  const [passed, chosen] = await Promise.all([clubAgePassed(invented(config)), clubLocaleChosen()]);
  // the club's campaign pictures (clubs/art.ts): the lines stand around them, one picture per line in turn
  const art = (CLUB_ART[config.id]?.intro ?? []).map(p => ({
    src: artSrc(config.id, p, p.widths[1] ?? p.widths[0] ?? 800),
    srcSet: artSrcSet(config.id, p),
    alt: artAlt(p, locale),
    ratio: p.ratio,
    focus: p.focus,
  }));
  return <ClubIntro words={CLUB_INTROS[config.id]} art={art} playLines={plays(config)} invented={invented(config)} agePassed={passed} locale={locale} languages={config.languages} languageChosen={chosen} />;
}
