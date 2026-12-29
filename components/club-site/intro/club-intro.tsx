'use client';

// The entry screen (club-entry.tsx mounts it on every page): text only, on the theme's ground.
//   The lines (the club's own, clubs/<id>/intro.ts): on the home, once per browser session, one at a time in the
//   home's wide capitals in the middle of the screen, nothing else but a small "Skip". Each sentence slides up out of
//   its own line, the second a beat after the first, and leaves the same way.
//   The gate: after the last line (and on any page for a visitor who has not answered yet) one screen with the age
//   question and the language choice; where the profiles are invented also a box to tick that says so. "Enter" says they are an adult and sets the language, remembered for 30 days
//   (lib/club-site/entry-actions.ts); "Leave" goes to a search engine. A visitor who has answered sees only the lines.
// Any click, tap, wheel, swipe, Escape, Enter or Space during the lines jumps to the gate (or, once answered, ends
// the intro). Nothing but its two buttons passes the gate: no key, no click beside them, and a button does not take
// the click that skipped the lines. When it ends the screen lifts like a sheet and the page's own arrival plays from
// its start. While it shows, the page under it is inert. With reduced motion nothing slides: the lines change in
// place and the screen fades. The lines never play while the flower shop is on (disguise/disguise.tsx), and Escape
// is not swallowed, so Escape twice reaches the flowers from here too; the gate is still there on the way back.
// A club with campaign pictures (clubs/art.ts) shows the lines as a poster, after the Badass Bitches in Brand podcast:
// a black-and-white picture in the middle, one per line in turn, the set-up in black at the top left and the
// punchline in the club's red at the bottom right, both in front of the picture. Red is only ever the punchline (and
// the gate's "Enter"): the club's voice, never decoration, never on a picture.
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { asWritten } from '@/lib/club-site/as-written';
import type { ClubLanguage } from '@/lib/club-site/config';
import { enterClub } from '@/lib/club-site/entry-actions';
import { ageAnswer, CLUB_AGE_COOKIE, CLUB_ENTRY_MAX_AGE, CLUB_LANG_COOKIE } from '@/lib/club-site/i18n';
import { cn } from '@/lib/utils';
import { DISGUISE_KEY, ENTRY_FREE, INTRO_KEY, INTRO_LINES_CLASS, INTRO_WAIT_CLASS, entryPath } from './intro-boot';
import s from './club-intro.module.css';

export interface IntroWords {
  /** the lines, in order; each is one screen of one or two short sentences, the second the punchline */
  lines: string[][];
  /** the age question in the club's voice (the plain rule stands under it either way) */
  question?: string;
}
export type ClubIntroWords = { en: IntroWords } & Partial<Record<ClubLanguage, IntroWords>>;

/** one campaign picture, ready to draw (club-entry.tsx reads them from clubs/art.ts) */
export interface IntroPicture {
  src: string;
  srcSet: string;
  alt: string;
  /** width / height */
  ratio: number;
  focus?: string;
}

export interface ClubIntroProps {
  words?: ClubIntroWords;
  /** the club's campaign pictures: with any, the lines are a poster around them */
  art?: readonly IntroPicture[];
  /** the club plays its lines on the home (the pitch setting, and it has lines) */
  playLines: boolean;
  /** the profiles are invented (a pitch, the sandbox): the visitor ticks that they understand it before they enter */
  invented: boolean;
  /** this visitor has passed the age gate before */
  agePassed: boolean;
  /** the page language */
  locale: string;
  languages: readonly ClubLanguage[];
  /** the visitor chose the language themselves; else the browser's language may pick it */
  languageChosen: boolean;
}

export const GATE: Record<ClubLanguage, { label: string; question: string; rule: string; invented: string; enter: string; leave: string; skip: string; language: string }> = asWritten({
  en: { label: 'Entry', question: 'Are you 18 or older?', rule: 'This site is for adults. Enter only if you are 18 or older.', invented: 'I understand that the profiles here are invented examples and the pictures are AI-generated.', enter: 'Enter', leave: 'Leave', skip: 'Skip', language: 'Language' },
  de: { label: 'Eingang', question: 'Bist du 18 oder älter?', rule: 'Diese Website ist für Erwachsene. Eintritt nur ab 18 Jahren.', invented: 'Ich habe verstanden: Die Profile hier sind erfundene Beispiele, die Bilder sind KI-generiert.', enter: 'Eintreten', leave: 'Gehen', skip: 'Überspringen', language: 'Sprache' },
  fr: { label: 'Entrée', question: 'As-tu 18 ans ou plus ?', rule: 'Ce site est réservé aux adultes. Entre seulement si tu as 18 ans ou plus.', invented: 'J’ai compris : les profils ici sont des exemples inventés et les images sont générées par IA.', enter: 'Entrer', leave: 'Partir', skip: 'Passer', language: 'Langue' },
  it: { label: 'Ingresso', question: 'Hai 18 anni o più?', rule: 'Questo sito è per adulti. Entra solo se hai almeno 18 anni.', invented: 'Ho capito: i profili qui sono esempi inventati e le immagini sono generate con IA.', enter: 'Entra', leave: 'Esci', skip: 'Salta', language: 'Lingua' },
}, 'gate');
const LANGUAGE_NAME: Record<ClubLanguage, string> = { en: 'English', de: 'Deutsch', fr: 'Français', it: 'Italiano' };
/** where "Leave" goes */
const ELSEWHERE = 'https://www.google.com/';

type Phase = 'idle' | 'lines' | 'gate' | 'leaving' | 'gone';

const LEAD = 200;
const LEAVE = 900;
const STILL_LEAVE = 320;
/** the gate's buttons wake up a moment after it shows: the click that skipped the lines is not an answer */
const GATE_ARMS = 450;
/** how long a line stays: a beat, time to read each word, and the pause before a punchline (about 6 s for all seven
 *  of Maxim's lines; QA 2026-12-02, P2-13) */
const holdFor = (line: string[] = []) => Math.max(650, 200 + 80 * line.join(' ').split(/\s+/).length + 150 * (line.length - 1));

const stored = (key: string) => {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    // no storage: nothing could remember the lines, so they are never played
    return key === INTRO_KEY;
  }
};

export function ClubIntro({ words, art = [], playLines, invented, agePassed, locale, languages, languageChosen }: ClubIntroProps) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('idle');
  const [view, setView] = useState<'lines' | 'gate'>('lines');
  const [step, setStep] = useState(-1);
  const [still, setStill] = useState(false);
  const [lang, setLang] = useState<ClubLanguage>(languages.find(l => locale.startsWith(l)) ?? languages[0] ?? 'en');
  const [busy, setBusy] = useState(false);
  const [understood, setUnderstood] = useState(!invented);
  const [answered, setAnswered] = useState(agePassed);
  const at = useRef<Phase>('idle');
  const passed = useRef(agePassed);
  const armed = useRef(0);
  const held = useRef<HTMLElement[]>([]);
  const gate = useRef<HTMLDivElement>(null);

  const go = useCallback((next: Phase) => {
    at.current = next;
    if (next === 'lines' || next === 'gate') setView(next);
    if (next === 'gate') armed.current = Date.now() + GATE_ARMS;
    setPhase(next);
  }, []);

  // on every page this tab opens: the lines (the home, once per tab), the gate (until answered), or nothing
  /* eslint-disable react-hooks/set-state-in-effect -- decided from the browser (sessionStorage, the address, its language, the motion preference) on arrival */
  useLayoutEffect(() => {
    if (at.current !== 'idle' && at.current !== 'gone') return;
    const path = entryPath(pathname);
    const needsAge = !passed.current && !ENTRY_FREE.includes(path);
    const lines = playLines && Boolean(words) && path === '/' && !stored(INTRO_KEY) && !stored(DISGUISE_KEY);
    if (!lines && !needsAge) {
      document.documentElement.classList.remove(INTRO_WAIT_CLASS);
      go('gone');
      return;
    }
    // a first visit follows the browser's language until the visitor chooses
    if (!languageChosen && !passed.current) {
      const own = languages.find(l => navigator.language?.toLowerCase().startsWith(l));
      if (own) setLang(own);
    }
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.documentElement.classList.remove(INTRO_LINES_CLASS);
    // a tap on the cover's "Skip" before this script arrived (intro-boot.ts)
    const skipped = (window as { __clubIntroSkip?: number }).__clubIntroSkip === 1;
    if (lines) {
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {}
      setStep(-1);
      if (skipped) go(passed.current ? 'leaving' : 'gate');
      else go('lines');
    } else go('gate');
  }, [pathname, playLines, words, languages, languageChosen, go]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const text = (words?.[lang] ?? words?.en)?.lines ?? [];
  const n = text.length;

  /** the lines are over (or skipped): the gate, or straight out for a visitor who has answered */
  const endLines = useCallback(() => {
    if (at.current === 'lines') go(passed.current ? 'leaving' : 'gate');
  }, [go]);

  /** give the page back: unless the flower shop took over meanwhile (it holds the page itself) */
  const release = useCallback(() => {
    const mine = held.current;
    held.current = [];
    if (stored(DISGUISE_KEY)) return;
    mine.forEach(el => el.removeAttribute('inert'));
    document.documentElement.style.overflow = '';
  }, []);

  // while it shows: the page under it is inert and does not scroll; the cover from the boot script is no longer needed.
  // The flower shop lets the page go when it closes: then it is held again.
  useLayoutEffect(() => {
    if (phase !== 'lines' && phase !== 'gate') return;
    const hold = () => {
      if (at.current !== 'lines' && at.current !== 'gate') return;
      const others = [document.getElementById('main'), ...document.querySelectorAll<HTMLElement>('body > header, body > footer')].filter((x): x is HTMLElement => !!x && !x.hasAttribute('inert'));
      others.forEach(el => el.setAttribute('inert', ''));
      held.current = [...held.current, ...others];
      document.documentElement.style.overflow = 'hidden';
    };
    document.documentElement.classList.remove(INTRO_WAIT_CLASS);
    hold();
    let again: ReturnType<typeof setTimeout> | undefined;
    const onDisguise = (e: Event) => {
      clearTimeout(again);
      if (!(e as CustomEvent<boolean>).detail) again = setTimeout(hold, 60);
      else if (at.current === 'lines') endLines();
    };
    window.addEventListener(DISGUISE_KEY, onDisguise);
    return () => {
      clearTimeout(again);
      window.removeEventListener(DISGUISE_KEY, onDisguise);
    };
  }, [phase, endLines]);

  // the sequence: a beat, then line after line
  useEffect(() => {
    if (phase !== 'lines') return;
    const t = setTimeout(
      () => {
        if (step >= n - 1) endLines();
        else setStep(step + 1);
      },
      step < 0 ? LEAD : holdFor(text[step]),
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `text` is read for the line at `step`; a language change mid-line keeps its beat
  }, [phase, step, n, endLines]);

  // the gate takes the focus (not a button: no held key answers it)
  useEffect(() => {
    if (phase === 'gate') gate.current?.focus({ preventScroll: true });
  }, [phase]);

  // leaving: the page is given back at once, its arrival starts over under the lifting sheet, then the layer goes
  useEffect(() => {
    if (phase !== 'leaving') return;
    release();
    if (document.activeElement instanceof HTMLElement && document.activeElement.closest('[data-club-intro]')) document.activeElement.blur();
    if (!still) {
      document
        .getElementById('main')
        ?.getAnimations?.({ subtree: true })
        .forEach(a => {
          if (!(a instanceof CSSAnimation) || a.timeline !== document.timeline || a.effect?.getComputedTiming().iterations === Infinity) return;
          a.cancel();
          a.play();
        });
    }
    const t = setTimeout(() => go('gone'), still ? STILL_LEAVE : LEAVE);
    return () => clearTimeout(t);
  }, [phase, still, release, go]);

  // the keys and a swipe end the lines; the gate has no key of its own
  useEffect(() => {
    if (phase !== 'lines') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') endLines();
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        endLines();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchmove', endLines, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchmove', endLines);
    };
  }, [phase, endLines]);

  // the wheel ends the lines too, and never reaches the page under the screen (on the home a wheel starts the zoom):
  // it is kept from the page until the layer is gone and the wheel has rested
  useEffect(() => {
    if (phase === 'idle') return;
    let last = Date.now();
    let poll: ReturnType<typeof setInterval> | undefined;
    const onWheel = (e: WheelEvent) => {
      last = Date.now();
      e.preventDefault();
      e.stopPropagation();
      endLines();
    };
    const off = () => {
      window.removeEventListener('wheel', onWheel, true);
      clearInterval(poll);
    };
    window.addEventListener('wheel', onWheel, { capture: true, passive: false });
    if (phase === 'gone') poll = setInterval(() => Date.now() - last > 250 && off(), 80);
    return off;
  }, [phase, endLines]);

  // gone (or the chrome unmounted): nothing stays held
  useEffect(() => {
    if (phase === 'gone') release();
  }, [phase, release]);
  useEffect(() => () => release(), [release]);

  const enter = async () => {
    if (busy || !understood || Date.now() < armed.current) return;
    setBusy(true);
    try {
      await enterClub(lang, invented);
    } catch {
      // the server did not answer: remember it here, the next page reads it
      const keep = `; path=/; max-age=${CLUB_ENTRY_MAX_AGE}; samesite=lax`;
      document.cookie = `${CLUB_AGE_COOKIE}=${ageAnswer(invented)}${keep}`;
      document.cookie = `${CLUB_LANG_COOKIE}=${lang}${keep}`;
    }
    passed.current = true;
    setAnswered(true);
    setBusy(false);
    go('leaving');
  };
  const leave = () => {
    if (Date.now() >= armed.current) window.location.replace(ELSEWHERE);
  };

  // before the decision (the server's HTML, the first frame): only the cover, which the boot script switches on
  // the cover until this script runs; with the lines to come it already shows "Skip" (a tap is kept: intro-boot.ts)
  if (phase === 'idle')
    return (
      <div aria-hidden className={s.wait}>
        <span className={cn(s.micro, s.skip, s.waitSkip)}>{GATE[lang].skip}</span>
      </div>
    );
  if (phase === 'gone') return null;

  const t = GATE[lang];
  const line = text[Math.max(step, 0)] ?? [];
  const poster = art.length > 0;
  // the poster: a picture per line, in turn
  const shown = poster ? Math.max(step, 0) % art.length : -1;
  const question = (words?.[lang] ?? (lang === 'en' ? words?.en : undefined))?.question ?? t.question;

  return (
    <div className={cn(s.root, view === 'lines' && s.skippable, poster && view === 'lines' && s.poster, poster && s.red, phase === 'leaving' && s.leaving, still && s.still)} lang={lang} onClick={view === 'lines' ? endLines : undefined} data-club-intro>
      {view === 'lines' ? (
        <div role="region" aria-label={t.label}>
          <p className="sr-only">{text.map(l => l.join(' ')).join(' ')}</p>
          {poster && (
            <div className={s.pictures} aria-hidden>
              {art.map((p, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- the club's own resized files; the image optimizer is closed in club mode
                <img
                  key={p.src}
                  src={p.src}
                  srcSet={p.srcSet}
                  sizes="(min-width: 768px) 60vw, 72vw"
                  alt=""
                  className={cn(s.picture, i === shown && s.pictureOn)}
                  style={{ '--ratio': p.ratio, objectPosition: p.focus } as CSSProperties}
                  decoding="async"
                  fetchPriority={i === 0 ? 'high' : 'low'}
                />
              ))}
            </div>
          )}
          <div className={s.stage} aria-hidden>
            {step >= 0 && (
              <p key={step} className={cn('font-display', s.line, step === n - 1 && answered && s.last, line.length === 1 && s.single)} style={{ '--hold': `${holdFor(line)}ms` } as CSSProperties}>
                {line.map((sentence, si) => (
                  <span key={si} className={cn(s.sentence, (si > 0 || line.length === 1) && s.punch)}>
                    <span style={{ '--s': si } as CSSProperties}>{sentence}</span>
                  </span>
                ))}
              </p>
            )}
          </div>
          <button type="button" className={cn(s.micro, s.skip)} onClick={endLines}>
            {t.skip}
          </button>
        </div>
      ) : (
        <div ref={gate} className={s.stage} role="dialog" aria-modal="true" aria-labelledby="club-entry-question" aria-describedby="club-entry-rule" tabIndex={-1}>
          <h2 key={lang} id="club-entry-question" className={cn('font-display', s.line)}>
            <span className={s.sentence}>
              <span style={{ '--s': 0 } as CSSProperties}>{question}</span>
            </span>
          </h2>
          <div className={s.answer}>
            <p id="club-entry-rule" className={cn(s.micro, s.faint)}>
              {t.rule}
            </p>
            {languages.length > 1 && (
              <div className={s.languages} role="group" aria-label={t.language}>
                {languages.map(l => (
                  <button key={l} type="button" lang={l} className={cn(s.micro, s.language, l === lang && s.languageOn)} aria-pressed={l === lang} onClick={() => setLang(l)}>
                    {LANGUAGE_NAME[l]}
                  </button>
                ))}
              </div>
            )}
            {invented && (
              <label className={s.understood}>
                <input type="checkbox" checked={understood} onChange={e => setUnderstood(e.target.checked)} />
                <span>{t.invented}</span>
              </label>
            )}
            <div className={s.actions}>
              <button type="button" className={s.enter} onClick={enter} disabled={busy || !understood}>
                {t.enter}
              </button>
              <button type="button" className={cn(s.micro, s.leave)} onClick={leave}>
                {t.leave}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
