// The guide to sex work as a page (lib/guide/types.ts holds what it says): loud on purpose, in the manner of a
// campaign site (flat floods of colour, giant condensed capitals, round stickers, running tapes, cards that turn),
// in the site's own palette: its ground, its ink, its white and one accent. Used by a club site
// (app/club-site/straight-talk) and ready for the directory: nothing here knows which site it is on.
//
// Server component. The interactions are small client components: the quiz (guide-quiz.tsx), the flag sorter
// (guide-sorter.tsx), the country switch (guide-country.tsx) and the counting figures (count-up.tsx). Everything
// they show is also in the page as text, so it reads without script. Motion is CSS, scroll-driven where the browser
// can, and off with reduced motion (guide.module.css).
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { GUIDE_COUNTRIES, guideSources, said, type Guide, type GuideCountry, type GuideFact, type GuideHead, type GuideScope, type GuideSource } from '@/lib/guide/types';
import { cn } from '@/lib/utils';
import { CountUp } from './count-up';
import { CountrySwitch, GuideCountryScope } from './guide-country';
import { GuideQuiz } from './guide-quiz';
import { GuideSorter } from './guide-sorter';
import s from './guide.module.css';
import { guideWords, put, type GuideWords } from './words';

type Tone = 'ground' | 'ink' | 'paper' | 'accent';

/** "2026-12-02" → "2 December 2026", "2025-12" → "December 2025", "2021" → "2021" */
function dateText(date: string, locale: string): string {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(date);
  if (!m) return date;
  if (!m[2]) return m[1]!;
  const lang = locale.slice(0, 2).toLowerCase() === 'de' ? 'de-CH' : 'en-GB';
  const at = new Date(Date.UTC(+m[1]!, +m[2] - 1, m[3] ? +m[3] : 1, 12));
  return new Intl.DateTimeFormat(lang, { day: m[3] ? 'numeric' : undefined, month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at);
}

function Giant({ lines, as: Tag = 'h2', id }: { lines: string[]; as?: 'h1' | 'h2'; id?: string }) {
  return (
    <Tag className={s.giant} id={id}>
      {lines.map((line, i) => (
        <span key={i} className={s.giantLine} style={{ '--l': i } as CSSProperties}>
          <span>{line}</span>{' '}
        </span>
      ))}
    </Tag>
  );
}

/** a line of capitals running across the screen, for the eye only */
function Tape({ words, tilt = false, tone = 'ink' }: { words: string[]; tilt?: boolean; tone?: 'ink' | 'accent' | 'line' }) {
  const run = [...words, ...words, ...words];
  return (
    <div className={cn(s.tape, tilt && s.tapeTilt, tone === 'accent' && s.tapeAccent, tone === 'line' && s.tapeLine)} aria-hidden>
      <div className={s.tapeRun}>
        {[0, 1].map(half => (
          <span key={half} className={s.tapeHalf}>
            {run.map((w, i) => (
              <span key={i} className={s.tapeWord}>
                {w}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

/** a round sticker: words set around a circle, something short in the middle */
function RoundSticker({ around, middle, className }: { around: string; middle: string; className?: string }) {
  return (
    <span className={cn(s.sticker, s.stickerRound, className)} aria-hidden>
      <svg viewBox="0 0 200 200" className={s.stickerSpin}>
        <defs>
          <path id="guide-ring" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
        </defs>
        <text className={s.stickerRing}>
          <textPath href="#guide-ring" textLength="470">
            {around}
          </textPath>
        </text>
      </svg>
      <span className={s.stickerMiddle}>{middle}</span>
    </span>
  );
}

function SourceNote({ source, more = [], w, locale, draft = false }: { source: GuideSource; more?: GuideSource[]; w: GuideWords; locale: string; draft?: boolean }) {
  return (
    <span className={s.note}>
      {draft && <span className={s.draft}>{w.draft}</span>}
      <a href={source.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
        {w.source}: {source.name} <span aria-hidden>↗</span>
      </a>
      {more.map(m => (
        <a key={m.url} href={m.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
          {m.name} <span aria-hidden>↗</span>
        </a>
      ))}
      {source.checked && <span className={s.noteDate}>{put(w.checked, { date: dateText(source.checked, locale) })}</span>}
    </span>
  );
}

const isCountry = (c: string): c is GuideCountry => (GUIDE_COUNTRIES as readonly string[]).includes(c);

function scopeText(scope: GuideScope, w: GuideWords): string {
  return scope === 'all' ? w.everywhere : scope === 'eu' ? w.europe : w.countries[scope];
}

function Section({ id, n, tone, head, locale, arc = false, bar, children }: { id: string; n: number; tone: Tone; head: GuideHead; locale: string; arc?: boolean; bar?: ReactNode; children: ReactNode }) {
  const lines = locale.slice(0, 2).toLowerCase() === 'de' ? head.title.de : head.title.en;
  return (
    <section id={id} className={cn(s.section, s[tone], arc && s.arc)} aria-labelledby={`${id}-title`}>
      <header className={s.head}>
        <p className={s.micro}>
          {String(n).padStart(2, '0')} · {said(head.label, locale)}
        </p>
        <Giant lines={lines} id={`${id}-title`} />
        <p className={s.lead}>{said(head.lead, locale)}</p>
      </header>
      {/* stays at the top while its section is read: where you are, and the country where the section has one */}
      <div className={s.bar}>
        <span className={s.barLabel}>
          {String(n).padStart(2, '0')} · {said(head.label, locale)}
        </span>
        {bar}
      </div>
      <div className={s.body}>{children}</div>
    </section>
  );
}

/** facts as a numbered list; with `byCountry`, each fact shows only under its country (guide-country.tsx) */
function FactList({ facts, w, locale, byCountry = false, tags = false }: { facts: GuideFact[]; w: GuideWords; locale: string; byCountry?: boolean; tags?: boolean }) {
  return (
    <ol className={s.facts}>
      {facts.map(f => (
        <li key={f.id} className={cn(s.fact, f.draft && s.factDraft)} data-for={byCountry && isCountry(f.country) ? f.country : undefined}>
          {f.topic && <p className={s.topic}>{said(f.topic, locale)}</p>}
          <p className={s.factText}>
            {tags && <span className={s.tag}>{scopeText(f.country, w)}</span>}
            {said(f.claim, locale)}
          </p>
          <SourceNote source={f.source} more={f.more} w={w} locale={locale} draft={f.draft} />
        </li>
      ))}
    </ol>
  );
}

export interface GuideLink {
  href: string;
  label: string;
}

/** `links`: where the page ends (the site's own pages); `first`: the country shown first; `chrome`: "panel" on a
 *  site whose header is a small panel in the corner (the club sites), so the section bar may sit beside it */
export function GuidePage({ guide: g, locale, links = [], first = 'ch', chrome = 'bar' }: { guide: Guide; locale: string; links?: GuideLink[]; first?: GuideCountry; chrome?: 'bar' | 'panel' }) {
  const w = guideWords(locale);
  const t = (x: { en: string; de: string }) => said(x, locale);
  const de = locale.slice(0, 2).toLowerCase() === 'de';
  const lang = de ? 'de-CH' : 'en-GB';
  const countries = GUIDE_COUNTRIES.map(id => ({ id, code: id.toUpperCase(), name: w.countries[id] }));
  const pick = <CountrySwitch countries={countries} label={w.country} />;
  const sources = guideSources(g);
  const tape = g.tapes.map(t);
  const introWords = t(g.hero.intro).split(/\s+/);

  const sections: { id: string; head: GuideHead }[] = [
    { id: 'quiz', head: g.quiz.head },
    { id: 'facts', head: g.numbers.head },
    { id: 'law', head: g.law.head },
    { id: 'flags', head: g.flags.head },
    { id: 'rules', head: g.rules.head },
    { id: 'safer', head: g.safer.head },
    { id: 'myths', head: g.myths.head },
    { id: 'money', head: g.money.head },
    { id: 'act', head: g.act.head },
    { id: 'workers', head: g.workers.head },
    { id: 'europe', head: g.europe.head },
    ...(g.about ? [{ id: 'about', head: g.about.head }] : []),
    { id: 'help', head: g.resources.head },
  ];
  const n = (id: string) => sections.findIndex(x => x.id === id) + 1;

  return (
    <GuideCountryScope first={first} className={cn(s.page, chrome === 'panel' && s.panelChrome)}>
      {/* ---------- the opening ---------- */}
      <header className={s.hero}>
        <p className={cn(s.micro, s.heroLabel)}>{t(g.hero.label)}</p>
        <div className={s.heroWord}>
          <Giant as="h1" lines={de ? g.hero.word.de : g.hero.word.en} />
          {g.hero.stickers[0] && <RoundSticker around={t(g.hero.stickers[0])} middle={g.hero.stickers[2] ? t(g.hero.stickers[2]) : ''} className={s.stickerA} />}
          {g.hero.stickers[1] && (
            <span className={cn(s.sticker, s.stickerPill, s.stickerB)} aria-hidden>
              {t(g.hero.stickers[1])}
            </span>
          )}
          <span className={cn(s.sticker, s.stickerBurst, s.stickerC)} aria-hidden>
            <svg viewBox="0 0 100 100">
              <polygon points="50,2 59,16 74,8 77,25 94,24 90,41 99,50 90,59 94,76 77,75 74,92 59,84 50,98 41,84 26,92 23,75 6,76 10,59 1,50 10,41 6,24 23,25 26,8 41,16" />
            </svg>
            <span>?!</span>
          </span>
        </div>
        <nav className={s.contents} aria-label={w.contents}>
          {sections.map(x => (
            <a key={x.id} href={`#${x.id}`} className={s.chip}>
              {t(x.head.label)}
            </a>
          ))}
        </nav>
      </header>

      <div className={s.intro}>
        <p className={s.introText} style={{ '--n': introWords.length } as CSSProperties}>
          {introWords.map((word, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>
              {word}{' '}
            </span>
          ))}
        </p>
      </div>

      <Tape words={tape} tilt />

      {/* ---------- the quiz ---------- */}
      <Section id="quiz" n={n('quiz')} tone="ink" head={g.quiz.head} locale={locale} arc>
        <GuideQuiz
          cards={g.quiz.cards.map(c => ({
            id: c.id,
            kind: c.kind === 'truth' ? w.truth : w.would,
            prompt: t(c.prompt),
            yes: c.kind === 'truth' ? w.yesTruth : w.yesWould,
            no: c.kind === 'truth' ? w.noTruth : w.noWould,
            answer: c.answer,
            verdict: t(c.verdict),
            why: t(c.why),
            source: { name: c.source.name, url: c.source.url },
          }))}
          words={{ card: w.card, right: w.right, wrong: w.wrong, again: w.again, score: w.score, left: w.left, reset: w.reset, source: w.source, scores: { all: t(g.quiz.scores.all), most: t(g.quiz.scores.most), few: t(g.quiz.scores.few) } }}
        />
      </Section>

      {/* ---------- the numbers ---------- */}
      <Section id="facts" n={n('facts')} tone="ground" head={g.numbers.head} locale={locale} arc>
        {g.numbers.hotline.map(h => {
          const r = g.resources.items.find(x => x.id === h.resource);
          if (!r?.phone) return null;
          return (
            <div key={h.resource} className={s.hotline}>
              <a href={`tel:${r.phone}`} className={s.hotlinePill}>
                {r.phoneText ?? r.phone}
              </a>
              <p className={s.hotlineText}>
                {t(h.label)} <span>{t(h.note)}</span>
              </p>
              <SourceNote source={r.source} w={w} locale={locale} />
            </div>
          );
        })}
        <ol className={s.numbers}>
          {g.numbers.items.map((f, i) => (
            <li key={f.id} className={s.number} style={{ '--i': i } as CSSProperties}>
              <p className={s.cardLabel}>
                {w.fact} {String(i + 1).padStart(2, '0')} · {scopeText(f.country, w)}
              </p>
              <p className={s.figure} style={{ '--k': Math.min(1, 3.4 / f.value.length) } as CSSProperties}>
                <CountUp value={f.value} lang={lang} />
                {f.unit && <span className={s.unit}>{t(f.unit)}</span>}
              </p>
              <p className={s.numberText}>{t(f.claim)}</p>
              <SourceNote source={f.source} more={f.more} w={w} locale={locale} draft={f.draft} />
            </li>
          ))}
        </ol>
      </Section>

      {/* ---------- the law ---------- */}
      <Section id="law" n={n('law')} tone="paper" head={g.law.head} locale={locale} bar={pick}>
        <FactList facts={g.law.facts} w={w} locale={locale} byCountry />
      </Section>

      <Tape words={[t(g.flags.head.label)]} tone="accent" />

      {/* ---------- green or red ---------- */}
      <Section id="flags" n={n('flags')} tone="ink" head={g.flags.head} locale={locale}>
        <GuideSorter
          cards={g.flags.cards.map(c => ({ id: c.id, flag: c.flag, text: t(c.text), why: t(c.why), source: c.source && { name: c.source.name, url: c.source.url } }))}
          words={{ green: w.green, red: w.red, right: w.right, wrong: w.wrong, next: w.next, flagOf: w.flagOf, flagsDone: w.flagsDone, reset: w.reset, source: w.source }}
        />
        <p className={s.aside}>{t(g.flags.note)}</p>
        {g.flags.caveat && <p className={s.caveat}>{t(g.flags.caveat)}</p>}
        <details className={s.flagList}>
          <summary>{w.flagsList}</summary>
          <div className={s.flagCols}>
            {(['green', 'red'] as const).map(flag => (
              <div key={flag}>
                <h3 className={cn(s.flagColTitle, flag === 'red' && s.flagColRed)}>{flag === 'green' ? w.greens : w.reds}</h3>
                <ul className={s.flagItems}>
                  {g.flags.cards
                    .filter(c => c.flag === flag)
                    .map(c => (
                      <li key={c.id}>
                        <p className={s.flagItem}>{t(c.text)}</p>
                        <p className={s.flagWhy}>{t(c.why)}</p>
                        {c.source && <SourceNote source={c.source} more={c.more} w={w} locale={locale} />}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </Section>

      {/* ---------- manners ---------- */}
      <Section id="rules" n={n('rules')} tone="ground" head={g.rules.head} locale={locale} arc>
        <ol className={s.rules}>
          {g.rules.items.map((r, i) => (
            <li key={r.id} className={s.rule}>
              <span className={s.ruleNum} aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className={s.ruleTitle}>{t(r.title)}</h3>
              <p className={s.ruleText}>
                {t(r.text)}
                {r.source && <SourceNote source={r.source} more={r.more} w={w} locale={locale} />}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ---------- safer sex ---------- */}
      <Section id="safer" n={n('safer')} tone="accent" head={g.safer.head} locale={locale} arc>
        <FactList facts={g.safer.facts} w={w} locale={locale} tags />
      </Section>

      {/* ---------- myths ---------- */}
      <Section id="myths" n={n('myths')} tone="ground" head={g.myths.head} locale={locale} arc>
        <ul className={s.myths}>
          {g.myths.items.map(m => (
            <li key={m.id} className={s.myth}>
              <p className={s.mythSaid}>
                <span className={s.cardLabel}>{w.myth}</span>
                <span className={s.mythLine}>{t(m.myth)}</span>
              </p>
              <p className={s.mythFact}>
                <span className={s.cardLabel}>
                  {w.fact} · {scopeText(m.country, w)}
                </span>
                {t(m.fact)}
                <SourceNote source={m.source} more={m.more} w={w} locale={locale} />
              </p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ---------- the money ---------- */}
      <Section id="money" n={n('money')} tone="paper" head={g.money.head} locale={locale}>
        <FactList facts={g.money.facts} w={w} locale={locale} tags />
      </Section>

      <Tape words={tape} tilt tone="line" />

      {/* ---------- when something is off ---------- */}
      <Section id="act" n={n('act')} tone="ink" head={g.act.head} locale={locale} bar={pick}>
        <FactList facts={g.act.steps} w={w} locale={locale} byCountry />
      </Section>

      {/* ---------- for workers ---------- */}
      <Section id="workers" n={n('workers')} tone="ground" head={g.workers.head} locale={locale} arc bar={pick}>
        <FactList facts={g.workers.facts} w={w} locale={locale} byCountry />
      </Section>

      {/* ---------- Europe ---------- */}
      <Section id="europe" n={n('europe')} tone="paper" head={g.europe.head} locale={locale}>
        <ul className={s.models}>
          {g.europe.models.map((m, i) => (
            <li key={m.id} className={s.model}>
              <p className={s.cardLabel}>
                {String(i + 1).padStart(2, '0')}
                {m.where && ` · ${t(m.where)}`}
              </p>
              <h3 className={s.modelName}>{t(m.name)}</h3>
              <p className={s.modelText}>{t(m.text)}</p>
              <SourceNote source={m.source} more={m.more} w={w} locale={locale} draft={m.draft} />
            </li>
          ))}
        </ul>
      </Section>

      {/* ---------- who runs this (the directory's own section; a club's guide has none) ---------- */}
      {g.about && (
        <Section id="about" n={n('about')} tone="ground" head={g.about.head} locale={locale} arc>
          <ul className={s.models}>
            {g.about.blocks.map(b => (
              <li key={b.id} className={s.model}>
                <h3 className={s.modelName}>{t(b.title)}</h3>
                <p className={s.modelText}>{t(b.text)}</p>
                {b.link && (
                  <a href={b.link.url} className={s.sourceLink}>
                    {t(b.link.label)} <span aria-hidden>→</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ---------- who to call ---------- */}
      <Section id="help" n={n('help')} tone="ink" head={g.resources.head} locale={locale} arc bar={pick}>
        <ul className={s.resources}>
          {g.resources.items.map(r => (
            <li key={r.id} className={cn(s.resource, r.kind === 'emergency' && s.resourceHot)} data-for={isCountry(r.country) ? r.country : undefined}>
              <p className={s.cardLabel}>
                {w.kinds[r.kind]}
                {r.draft && <span className={s.draft}>{w.draft}</span>}
              </p>
              <h3 className={s.resourceName}>{de ? (r.nameDe ?? r.name) : r.name}</h3>
              {r.phone && (
                <a href={`tel:${r.phone}`} className={s.resourcePhone} aria-label={`${w.call}: ${de ? (r.nameDe ?? r.name) : r.name}, ${r.phoneText ?? r.phone}`}>
                  {r.phoneText ?? r.phone}
                </a>
              )}
              <p className={s.resourceText}>{t(r.what)}</p>
              {(r.hours || r.address) && (
                <p className={s.resourceMeta}>
                  {r.hours && <span>{t(r.hours)}</span>}
                  {r.address && <span>{r.address}</span>}
                </p>
              )}
              <a href={r.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
                {w.website} <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {/* ---------- the sources ---------- */}
      <footer className={s.sources}>
        <h2 className={s.micro}>{w.sources}</h2>
        <p className={s.sourcesLead}>{w.sourcesLead}</p>
        <ol className={s.sourceList}>
          {sources.map(src => (
            <li key={src.url}>
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                {src.name}
              </a>
              <span>
                {[
                  // a source dated after it was checked (or after today) is a rule taking effect then, not a
                  // publication from the future: say so ("in force from 1 January 2027 · checked 2 December 2026")
                  src.date && put(src.date > (src.checked ?? new Date().toISOString().slice(0, 10)) ? w.effective : w.dated, { date: dateText(src.date, locale) }),
                  src.checked ? put(w.checked, { date: dateText(src.checked, locale) }) : w.draft,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </li>
          ))}
        </ol>
        <p className={s.disclaimer}>{t(g.disclaimer)}</p>
        {links.length > 0 && (
          <nav className={s.end} aria-label={t(g.title)}>
            {links.map(l => (
              <Link key={l.href} href={l.href} className={s.out}>
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </footer>
    </GuideCountryScope>
  );
}
