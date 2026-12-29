'use client';
// Her page as a flight (Matthew, 2026-12-26; a try-out, on the twin only): she stands before her name, and behind her come her
// words, facts, offers, boundaries and days, each beside a photo, a clip or another look of hers; at the end, how to
// reach her and who else is here (use-flight.ts moves it, fly-profile-data.ts deals out the scenes).
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { EveningProfile } from '../evening/evening-page';
import { PhotoMedia } from '../evening/photo-media';
import type { StageLook } from '../evening/evening-stage';
import { ChatLink } from '../chat-link';
import { ContactLink } from '../contact-link';
import { SCENE, type FlyScene, type FlyText } from './fly-profile-data';
import { rememberPlace } from './fly-through';
import { useFlight } from './use-flight';
import app from './app.module.css';
import s from './fly-through.module.css';

/** the pictures this many scenes ahead load */
const AHEAD = 3;

export interface FlyProfileProps {
  id: string;
  p: Pick<EveningProfile, 'name' | 'age' | 'house' | 'status' | 'write' | 'call' | 'endLine' | 'control' | 'others'>;
  scenes: FlyScene[];
  /** what she wears as the page opens; without it her first photo, or her initial */
  opener?: Pick<StageLook, 'src' | 'aiLabel'>;
  openerPhoto?: { src: string; aiLabel?: string };
  example?: string;
  words: { back: string; prev: string; next: string; write: string; call: string; others: string };
}

function Text({ t }: { t: FlyText }) {
  if (t.kind === 'quote') return <blockquote className={s.quote}>{t.text}</blockquote>;
  return (
    <>
      {t.title && <h2>{t.title}</h2>}
      {t.kind === 'words' && t.text && <p>{t.text}</p>}
      {t.kind === 'facts' && (
        <dl>
          {t.facts.map(f => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      )}
      {t.kind === 'list' && (
        <ul className={s.list}>
          {t.items.map(i => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )}
      {t.kind === 'visit' && (
        <>
          {t.days.length > 0 && (
            <ul>
              {t.days.map(d => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
          {t.text && <p>{t.text}</p>}
          {t.link && (
            <Link href={t.link.href} className={s.textLink}>
              {t.link.label}
            </Link>
          )}
        </>
      )}
    </>
  );
}

export function FlyProfile({ id, p, scenes, opener, openerPhoto, example, words }: FlyProfileProps) {
  // she, the scenes, the end
  const stops = useMemo(() => Array.from({ length: scenes.length + 2 }, (_, i) => i * SCENE), [scenes.length]);
  const { front, area, space, step } = useFlight<HTMLElement>(stops, () => 0, 5);
  const [seen, setSeen] = useState(0);
  if (front > seen) setSeen(front);
  const end = stops.length - 1;
  const layer = (i: number) => 3 * (stops.length - i);

  // back among the women, one stands before the one whose page this was
  useEffect(() => rememberPlace(id), [id]);

  const ai = opener?.src ? opener.aiLabel : openerPhoto?.aiLabel;
  const shown = front ? scenes[front - 1]?.picture : undefined;
  const label = front === 0 ? ai : shown?.kind === 'photo' ? shown.photo.aiLabel : shown?.aiLabel;
  const note = [example, label].filter(Boolean).join(' · ');

  return (
    <main className={`${app.app} ${s.screen}`} data-pushed="">
      <h1 className={s.title}>{p.name}</h1>
      <Link href="/fly-through" className={s.back}>
        {words.back}
      </Link>
      <section ref={area} className={s.space} aria-label={p.name} {...space}>
        <b className={s.word} data-z={2} data-fade="word" data-at="-0.1 -0.1" data-phone="0 -0.4" style={{ zIndex: layer(0) - 1, ['--letters' as string]: Math.max(4, p.name.length) }} aria-hidden>
          {p.name}
        </b>
        <div className={s.figure} data-kind={opener?.src ? 'cutout' : openerPhoto ? 'photo' : 'none'} data-z={0} data-at="0.26 0" data-phone="0 0.05" style={{ zIndex: layer(0) }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
          {opener?.src || openerPhoto ? <img src={opener?.src ?? openerPhoto?.src} alt="" decoding="async" draggable={false} /> : <b aria-hidden>{p.name.trim().charAt(0)}</b>}
        </div>
        {scenes.map(({ text, picture }, n) => {
          const i = n + 1;
          const side = i % 2 ? -1 : 1;
          const both = !!text && !!picture;
          return [
            picture && (
              // data-id and data-on: a clip plays only while its scene is in front (photo-media.tsx)
              <section key={`p${i}`} className={picture.kind === 'look' ? s.figure : s.print} data-kind={picture.kind === 'look' ? 'cutout' : undefined} data-id={i} data-on={front === i ? '' : undefined} data-z={stops[i]} data-at={both ? `${0.18 * side} 0` : '0 0'} data-phone={both ? `${0.05 * side} -0.17` : '0 -0.04'} data-half={both || undefined} style={{ zIndex: layer(i) }} aria-label={picture.kind === 'photo' ? picture.photo.alt : p.name}>
                {i <= seen + AHEAD &&
                  (picture.kind === 'photo' ? (
                    <PhotoMedia photo={picture.photo} full />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- as above
                    <img src={picture.src} alt="" decoding="async" draggable={false} />
                  ))}
              </section>
            ),
            text && (
              <section key={`t${i}`} className={s.text} data-z={stops[i]} data-stop={i} data-fade="text" data-at={both ? `${-0.3 * side} 0` : '0 0'} data-phone={both ? '0 0.24' : '0 0'} style={{ zIndex: layer(i) + 1 }}>
                <Text t={text} />
              </section>
            ),
          ];
        })}
        <section className={s.text} data-z={stops[end]} data-stop={end} data-fade="text" data-at="0 -0.04" data-phone="0 -0.04" style={{ zIndex: layer(end) + 1 }}>
          <h2>{p.endLine}</h2>
          <div className={s.reach}>
            {p.write && (
              <ChatLink href={p.write} className={s.open}>
                {words.write}
              </ChatLink>
            )}
            {p.call && (
              <ContactLink href={p.call} className={s.plain}>
                {words.call}
              </ContactLink>
            )}
          </div>
          {p.others.length > 0 && (
            <nav className={s.others} aria-label={words.others}>
              <p>{words.others}</p>
              {p.others.map(o => (
                <Link key={o.href} href={o.href}>
                  {o.name}
                </Link>
              ))}
            </nav>
          )}
          <p className={s.control}>{p.control}</p>
        </section>
      </section>
      <footer className={s.foot}>
        <div className={s.about}>
          {front > 0 && front < end && <p className={s.name}>{p.name}</p>}
          {front < end && <p className={s.line}>{[p.age, p.house?.town, p.status].filter(Boolean).join(' · ')}</p>}
          {note && (
            <p className={s.note} data-testid={example ? 'example-profile-badge' : undefined}>
              {note}
            </p>
          )}
        </div>
        <button type="button" className={s.arrow} aria-label={words.prev} disabled={front === 0} onClick={() => step(-1)}>
          <span aria-hidden>↓</span>
        </button>
        <button type="button" className={s.arrow} aria-label={words.next} disabled={front === end} onClick={() => step(1)}>
          <span aria-hidden>↑</span>
        </button>
      </footer>
    </main>
  );
}
