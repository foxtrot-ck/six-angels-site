// f-ck.co's guide to sex work (/company/guide) as a page: loud like the original guide (giant capitals, round
// stickers, a running tape, chapters painted in floods, quiz cards that stamp your answer) but set in the company
// site's Geist and living inside its frame, in its light and dark schemes. What it says: lib/guide/company.ts (the
// neutral guide + content/company-guide.ts). Server component; the interactive parts are small islands (quiz.tsx,
// islands.tsx). Motion is CSS only and stops with reduced motion (guide.module.css).
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import type { CGChapter, CGItem, CGSource, CompanyGuide } from '@/lib/guide/company';
import { fill } from '@/lib/guide/quiz-score';
import s from './guide.module.css';
import { CopyLink, CountryScope, CountrySwitch, GuideIndex, PhoneBar, ScoreBoard, type IndexChapter } from './islands';
import { ChapterQuiz, type QuizWords } from './quiz';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
const TONE = { ground: s.tGround, ink: s.tInk, hot: s.tHot, acid: s.tAcid } as const;
const COUNTRIES = ['ch', 'de', 'at'] as const;

/** "2026-12-02" → "2 December 2026", "2025-12" → "December 2025", "2021" → "2021" */
function dateText(date: string, locale: string): string {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(date);
  if (!m) return date;
  if (!m[2]) return m[1]!;
  const at = new Date(Date.UTC(+m[1]!, +m[2] - 1, m[3] ? +m[3] : 1, 12));
  return new Intl.DateTimeFormat(locale, { day: m[3] ? 'numeric' : undefined, month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at);
}

const figure = (v: string, locale: string) => (/^\d+$/.test(v) ? new Intl.NumberFormat(locale).format(Number(v)) : v);
const forCountry = (c: CGChapter, item: CGItem) => (c.byCountry && (COUNTRIES as readonly string[]).includes(item.country) ? item.country : undefined);

function Sources({ sources, words, draft }: { sources: CGSource[]; words: CompanyGuide['copy']['words']; draft?: boolean }) {
  if (sources.length === 0) return null;
  const checked = sources[0]!.checked;
  return (
    <p className={s.sources}>
      {draft && <span className={s.draft}>{words.draft}</span>}
      {sources.map((src, i) => (
        <a key={src.url + i} href={src.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
          {i === 0 ? `${words.source}: ` : ''}
          {src.name} <span aria-hidden>↗</span>
        </a>
      ))}
      {checked && <span className={s.checked}>{fill(words.checked, { date: dateText(checked, words.locale) })}</span>}
    </p>
  );
}

function Giant({ lines, id, as: Tag = 'h2', className }: { lines: string[]; id?: string; as?: 'h1' | 'h2' | 'span'; className?: string }) {
  return (
    <Tag id={id} className={cx(s.giant, className)}>
      {lines.map((line, i) => (
        <span key={i} className={s.giantLine} style={{ '--l': i } as CSSProperties}>
          {line}{' '}
        </span>
      ))}
    </Tag>
  );
}

function Tape({ words, tilt }: { words: string[]; tilt?: 'up' | 'down' }) {
  const run = [...words, ...words];
  return (
    <div className={cx(s.tape, tilt === 'up' && s.tapeUp, tilt === 'down' && s.tapeDown)} aria-hidden>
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

function Body({ c, g }: { c: CGChapter; g: CompanyGuide }) {
  const w = g.copy.words;
  switch (c.layout) {
    case 'numbers':
      return (
        <ol className={s.numbers}>
          {c.items.map(it => (
            <li key={it.id} className={s.number}>
              <p className={s.tag}>{it.scope}</p>
              <p className={s.figure}>
                {figure(it.value ?? '', w.locale)}
                {it.unit && <span className={s.unit}>{it.unit}</span>}
              </p>
              <p className={s.numberText}>{it.text}</p>
              <Sources sources={it.sources} words={w} draft={it.draft} />
            </li>
          ))}
        </ol>
      );
    case 'flags':
      return (
        <details className={s.flagList}>
          <summary>{w.flagsList}</summary>
          <div className={s.flagCols}>
            {(['green', 'red'] as const).map(flag => (
              <div key={flag}>
                <h3 className={cx(s.flagHead, flag === 'red' ? s.flagRed : s.flagGreen)}>{flag === 'green' ? w.flag.green : w.flag.red}</h3>
                <ul className={s.flagItems}>
                  {c.items
                    .filter(it => it.flag === flag)
                    .map(it => (
                      <li key={it.id}>
                        <p className={s.flagItem}>{it.title}</p>
                        <p className={s.flagWhy}>{it.text}</p>
                        <Sources sources={it.sources} words={w} />
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      );
    case 'rules':
      return (
        <ol className={s.rules}>
          {c.items.map((it, i) => (
            <li key={it.id} className={s.rule}>
              <span className={s.ruleNum} aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className={s.ruleTitle}>{it.title}</h3>
                <p className={s.ruleText}>{it.text}</p>
                <Sources sources={it.sources} words={w} />
              </div>
            </li>
          ))}
        </ol>
      );
    case 'myths':
      return (
        <ul className={s.myths}>
          {c.items.map(it => (
            <li key={it.id} className={s.myth}>
              <p className={s.mythSaid}>
                <span className={cx(s.tag, s.tagHot)}>{w.myth}</span>
                <span className={s.mythLine}>{it.myth}</span>
              </p>
              <div className={s.mythFact}>
                <p className={s.tag}>
                  {w.fact} · {it.scope}
                </p>
                <p className={s.factText}>{it.text}</p>
                <Sources sources={it.sources} words={w} />
              </div>
            </li>
          ))}
        </ul>
      );
    case 'europe':
      return (
        <ul className={s.models}>
          {c.items.map((it, i) => (
            <li key={it.id} className={s.model}>
              <p className={s.tag}>
                {String(i + 1).padStart(2, '0')}
                {it.where && ` · ${it.where}`}
              </p>
              <h3 className={s.modelName}>{it.title}</h3>
              <p className={s.factText}>{it.text}</p>
              <Sources sources={it.sources} words={w} draft={it.draft} />
            </li>
          ))}
        </ul>
      );
    case 'resources':
      return (
        <ul className={s.contacts}>
          {c.items.map(it => (
            <li key={it.id} className={cx(s.contact, it.hot && s.contactHot)} data-for={forCountry(c, it)}>
              <p className={s.tag}>
                {it.topic} · {it.scope}
                {it.draft && <span className={s.draft}>{w.draft}</span>}
              </p>
              <h3 className={s.contactName}>{it.title}</h3>
              {it.phone && (
                <a href={`tel:${it.phone}`} className={s.phone} aria-label={`${w.call}: ${it.title}, ${it.phoneText}`}>
                  {it.phoneText}
                </a>
              )}
              <p className={s.contactText}>{it.text}</p>
              {it.url && (
                <a href={it.url} target="_blank" rel="noopener noreferrer" className={s.sourceLink}>
                  {w.website} <span aria-hidden>↗</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      );
    default:
      return (
        <ol className={s.facts}>
          {c.items.map(it => (
            <li key={it.id} className={cx(s.fact, it.draft && s.factDraft)} data-for={forCountry(c, it)}>
              {(it.topic || (!c.byCountry && it.country !== 'all')) && (
                <p className={s.tag}>
                  {it.topic}
                  {!c.byCountry && it.country !== 'all' && `${it.topic ? ' · ' : ''}${it.scope}`}
                </p>
              )}
              <p className={s.factText}>{it.text}</p>
              <Sources sources={it.sources} words={w} draft={it.draft} />
            </li>
          ))}
        </ol>
      );
  }
}

/**
 * `skin: "club"` draws the same guide in a club site's own theme (guide.module.css, ".club": the theme's ground, type
 * and one colour in place of f-ck.co's black, pink and acid); `top` is the id the "back to top" link jumps to;
 * `byline` is a line of the host's own above the opening (a club site says whose guide this is).
 */
export function CompanyGuidePage({ guide: g, skin, top = 'company-main', byline }: { guide: CompanyGuide; skin?: 'club'; top?: string; byline?: ReactNode }) {
  const { copy } = g;
  const w = copy.words;
  const quizWords: QuizWords = { question: w.question, right: w.right, wrong: w.wrong, answerWas: w.answerWas, score: w.score, left: w.left, retry: w.retry, source: w.source, next: w.nextQuestion, previous: w.previousQuestion, scores: w.scores };
  const index: IndexChapter[] = g.chapters.map(c => ({ id: c.id, num: c.num, label: c.label, questions: (c.quiz?.questions ?? []).map(q => ({ id: q.id, options: q.options })) }));
  const firstQuiz = g.chapters.find(c => c.quiz);
  const countries = COUNTRIES.map(id => ({ id, name: w.countries[id] }));

  return (
    <CountryScope className={cx(s.page, skin === 'club' && s.club)}>
      {/* ---------- the opening ---------- */}
      <header className={cx(s.hero, s.tGround)}>
        {byline}
        <p className={s.heroLabel}>{copy.hero.label}</p>
        <div className={s.heroWord}>
          <h1 className={s.heroH1}>
            <Giant as="span" lines={copy.hero.word} className={s.heroGiant} />
            <span className={s.heroTitle}>{copy.hero.title}</span>
          </h1>
          <div className={s.stickers} aria-hidden>
            <span className={cx(s.sticker, s.stickerRound)}>
              <svg viewBox="0 0 200 200" className={s.spin}>
                <defs>
                  <path id="company-guide-ring" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
                </defs>
                <text className={s.ring}>
                  <textPath href="#company-guide-ring" textLength="470">
                    {copy.hero.stickers.ring}
                  </textPath>
                </text>
              </svg>
              <span className={s.ringMiddle}>{copy.hero.stickers.middle}</span>
            </span>
            <span className={cx(s.sticker, s.stickerPill)}>{copy.hero.stickers.pill}</span>
            <span className={cx(s.sticker, s.stickerBurst)}>
              <svg viewBox="0 0 100 100">
                <polygon points="50,2 59,16 74,8 77,25 94,24 90,41 99,50 90,59 94,76 77,75 74,92 59,84 50,98 41,84 26,92 23,75 6,76 10,59 1,50 10,41 6,24 23,25 26,8 41,16" />
              </svg>
              <span>{copy.hero.stickers.burst}</span>
            </span>
          </div>
        </div>
        <p className={s.heroFacts}>{fill(copy.hero.facts, { chapters: g.chapters.length, questions: g.questionCount, sources: g.sources.length, date: dateText(g.checked, w.locale) })}</p>
        <div className={s.heroButtons}>
          <a href={`#${g.chapters[0]!.id}`} className={cx(s.btn, s.btnLoud)}>
            {copy.hero.start} <span aria-hidden>↓</span>
          </a>
          {firstQuiz && (
            <a href={`#quiz-${firstQuiz.id}`} className={s.btn}>
              {copy.hero.quizStart}
            </a>
          )}
        </div>
        <nav className={s.chips} aria-label={w.contents}>
          {g.chapters.map(c => (
            <a key={c.id} href={`#${c.id}`} className={s.chip}>
              <span className={s.chipNum}>{c.num}</span> {c.label}
            </a>
          ))}
        </nav>
      </header>

      <Tape words={copy.tape} tilt="up" />

      <div className={cx(s.intro, s.tGround)}>
        <p className={s.introText}>{copy.hero.intro}</p>
      </div>

      {/* ---------- the chapters ---------- */}
      <div className={s.layout}>
        <PhoneBar chapters={index} label={w.contents} progress={w.progress} />
        <GuideIndex chapters={index} label={w.contents} progress={w.progress} overall={w.overall} />
        <div id="guide-chapters" className={s.chapters}>
          {g.chapters.map(c => (
            <section key={c.id} id={c.id} className={cx(s.chapter, TONE[c.tone])} aria-labelledby={`${c.id}-title`}>
              <header className={s.chHead}>
                <p className={s.chLabel}>
                  <span className={s.chNum}>{c.num}</span> {c.label}
                </p>
                <Giant lines={c.title} id={`${c.id}-title`} />
                <p className={s.lead}>{c.lead}</p>
                <CopyLink id={c.id} label={w.copyLink} done={w.copied} failed={w.copyFailed} />
              </header>
              {c.byCountry && <CountrySwitch label={w.country} countries={countries} />}
              {c.hotline && (
                <div className={s.hotline} data-for={c.hotline.country}>
                  <a href={`tel:${c.hotline.phone}`} className={s.phone}>
                    {c.hotline.phoneText}
                  </a>
                  <p className={s.hotlineText}>
                    {c.hotline.label} <span>{c.hotline.note}</span>
                  </p>
                  <Sources sources={[c.hotline.source]} words={w} />
                </div>
              )}
              {c.layout === 'flags' && c.quiz && (
                <div id={`quiz-${c.id}`} className={s.quizAnchor}>
                  <ChapterQuiz chapter={c.num} title={c.quiz.title} intro={c.quiz.intro} questions={c.quiz.questions} words={quizWords} />
                </div>
              )}
              {c.note && <p className={s.note}>{c.note}</p>}
              {c.caveat && <p className={s.caveat}>{c.caveat}</p>}
              <Body c={c} g={g} />
              {c.layout !== 'flags' && c.quiz && (
                <div id={`quiz-${c.id}`} className={s.quizAnchor}>
                  <ChapterQuiz chapter={c.num} title={c.quiz.title} intro={c.quiz.intro} questions={c.quiz.questions} words={quizWords} />
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      <Tape words={copy.tape} tilt="down" />

      {/* ---------- the score ---------- */}
      <section id="score" className={cx(s.chapter, s.tGround, s.scoreSection)} aria-labelledby="score-title">
        <header className={s.chHead}>
          <Giant lines={w.yourScore.split(' ')} id="score-title" />
          <p className={s.lead}>{w.scoreIntro}</p>
        </header>
        <ScoreBoard chapters={index} words={{ score: w.score, noScore: w.noScore, overall: w.overall, reset: w.reset, progress: w.progress, scores: w.scores }} />
      </section>

      {/* ---------- the sources ---------- */}
      <section id="sources" className={cx(s.chapter, s.tGround, s.sourcesSection)} aria-labelledby="sources-title">
        <h2 id="sources-title" className={s.chLabel}>
          {w.sources}
        </h2>
        <p className={s.lead}>{w.sourcesLead}</p>
        <ol className={s.sourceList}>
          {g.sources.map(src => (
            <li key={src.url}>
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                {src.name}
              </a>
              <span>{[src.date && fill(w.dated, { date: dateText(src.date, w.locale) }), src.checked ? fill(w.checked, { date: dateText(src.checked, w.locale) }) : w.draft].filter(Boolean).join(' · ')}</span>
            </li>
          ))}
        </ol>
        <p className={s.disclaimer}>{copy.disclaimer}</p>
      </section>

      <section className={cx(s.chapter, s.tHot, s.end)} aria-labelledby="guide-end">
        <h2 id="guide-end" className={s.endTitle}>
          {copy.end.title}
        </h2>
        <p className={s.lead}>{copy.end.body}</p>
        <div className={s.heroButtons}>
          {copy.end.links.map(l =>
            /^https?:/.test(l.href) ? (
              <a key={l.href} href={l.href} rel="noopener" className={s.btn}>
                {l.label} <span aria-hidden>↗</span>
              </a>
            ) : (
              <Link key={l.href} href={l.href} className={s.btn}>
                {l.label} <span aria-hidden>→</span>
              </Link>
            ),
          )}
          <a href={`#${top}`} className={s.btn}>
            {w.toTop} <span aria-hidden>↑</span>
          </a>
        </div>
      </section>
    </CountryScope>
  );
}
