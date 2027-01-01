'use client';
// The stage's own moving parts (her-stage-page.tsx): her photos as tall prints beside her, and the practical questions
// as one list where a single answer is open at a time, so the column never grows past the screen.
import { useId, useState, type ReactNode } from 'react';
import { Gallery, type EveningPhoto } from './evening-parts';
import { PhotoMedia } from './photo-media';
import s from './evening.module.css';
import c from './her-stage.module.css';

type GalleryLabels = { open: string; all: string; close: string; prev: string; next: string; gallery: string };

/** One side of her photo page: one tall print, and (on the side that carries them) the rest as a row of small ones and
 *  the way into the whole gallery. Any of them opens the gallery at that photo. */
export function PhotoSide({ photos, show, rest = false, labels }: { photos: EveningPhoto[]; show: number; rest?: boolean; labels: GalleryLabels }) {
  const [at, setAt] = useState<number | null>(null);
  const ph = photos[show];
  if (!ph) return null;
  // the small ones: every photo that is not one of the two tall prints, four at most, the last one counting the others
  const others = rest ? photos.map((p, i) => ({ p, i })).filter(x => x.i > 1) : [];
  const small = others.slice(0, 4);
  const more = others.length - small.length;
  return (
    <div className={c.photoSide}>
      <button type="button" className={c.print} data-wide={ph.wide ? '' : undefined} onClick={() => setAt(show)} aria-haspopup="dialog" aria-label={`${ph.alt}: ${labels.open}`}>
        <PhotoMedia photo={ph} full wide className={s.cover} />
        {ph.aiLabel && <span className={s.ai}>{ph.aiLabel}</span>}
      </button>
      {rest && (
        <div className={c.printRow}>
          {small.map(({ p, i }, n) => (
            <button key={p.src} type="button" className={c.smallPrint} onClick={() => setAt(i)} aria-haspopup="dialog" aria-label={`${p.alt}: ${labels.open}`}>
              <PhotoMedia photo={p} lazy className={s.cover} />
              {n === small.length - 1 && more > 0 && <span className={c.printMore}>+{more}</span>}
            </button>
          ))}
          <button type="button" className={c.allPhotos} onClick={() => setAt(0)} aria-haspopup="dialog">
            <span>{labels.all.replace('{n}', String(photos.length))}</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
              <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
      )}
      <Gallery photos={photos} at={at} onClose={() => setAt(null)} onMove={setAt} labels={labels} />
    </div>
  );
}

/** Her photo page as one piece: the chosen photo stands in her place in the middle, the strip of every photo is on the
 *  left (her side), and stepping and the whole gallery are on the right. One `at` drives all three. */
export function PhotoPage({ photos, labels, note }: { photos: EveningPhoto[]; labels: GalleryLabels; note?: string }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const ph = photos[at];
  if (!ph) return null;
  const step = (d: number) => setAt(i => (i + d + photos.length) % photos.length);
  return (
    <>
      <div className={c.side} data-side="left" data-scroll="">
        <div className={c.sideIn}>
          <p className={c.kicker}>
            {at + 1} / {photos.length}
          </p>
          <ul className={c.strip} aria-label={labels.gallery}>
            {photos.map((p, i) => (
              <li key={p.src}>
                <button type="button" className={c.smallPrint} aria-pressed={i === at} aria-label={p.alt} onClick={() => setAt(i)}>
                  <PhotoMedia photo={p} lazy tile className={s.cover} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={c.center}>
        <button type="button" className={c.print} onClick={() => setOpen(at)} aria-haspopup="dialog" aria-label={`${ph.alt}: ${labels.open}`}>
          <PhotoMedia key={ph.src} photo={ph} full className={s.cover} />
          {ph.aiLabel && <span className={s.ai}>{ph.aiLabel}</span>}
        </button>
      </div>

      <div className={c.side} data-side="right" data-scroll="">
        <div className={c.sideIn}>
          {photos.length > 1 && (
            <div className={c.stepper}>
              <button type="button" onClick={() => step(-1)} aria-label={labels.prev}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                  <path d="M14 8H3M7.5 3.5 3 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
              <button type="button" onClick={() => step(1)} aria-label={labels.next}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                  <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
            </div>
          )}
          <button type="button" className={c.allPhotos} onClick={() => setOpen(at)} aria-haspopup="dialog">
            <span>{labels.all.replace('{n}', String(photos.length))}</span>
          </button>
          {note && <p className={c.note}>{note}</p>}
        </div>
      </div>

      <Gallery photos={photos} at={open} onClose={() => setOpen(null)} onMove={setOpen} labels={labels} />
    </>
  );
}

/** The practical questions: the first answer open, and opening another closes it. */
export function Answers({ items }: { items: { title: string; body: ReactNode }[] }) {
  const base = useId();
  const [open, setOpen] = useState(0);
  if (!items.length) return null;
  return (
    <div className={c.answers}>
      {items.map((it, i) => {
        const on = open === i;
        const id = `${base}-${i}`;
        return (
          <div key={it.title} className={c.answer} data-on={on ? '' : undefined}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={id} onClick={() => setOpen(on ? -1 : i)}>
                <span>{it.title}</span>
                <span className={s.plus} data-on={on ? '' : undefined} aria-hidden>
                  <i />
                  <i />
                </span>
              </button>
            </h3>
            <div id={id} className={s.fold} data-on={on ? '' : undefined} inert={!on}>
              <div className={s.foldInner}>
                <div className={c.answerBody}>{it.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Her offers: the few she chose first set large, the rest of her list as plain words that open in place. */
export function OfferList({ picked, all, labels }: { picked: { label: string; note?: string }[]; all: { label: string; note?: string }[]; labels: { title: string; lead: string; show: string; hide: string } }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rest = all.filter(o => !picked.some(p => p.label === o.label));
  return (
    <div className={c.offers}>
      <p className={c.kicker}>{labels.title}</p>
      <ul className={c.offerPicks}>
        {picked.map(o => (
          <li key={o.label}>{o.label}</li>
        ))}
      </ul>
      {rest.length > 0 && (
        <>
          <div id={id} className={s.fold} data-on={open ? '' : undefined} inert={!open}>
            <div className={s.foldInner}>
              <ul className={c.offerRest}>
                {rest.map(o => (
                  <li key={o.label}>{o.label}</li>
                ))}
              </ul>
            </div>
          </div>
          <button type="button" className={c.textLink} aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
            {(open ? labels.hide : labels.show).replace('{n}', String(all.length))}
            <span aria-hidden>{open ? ' −' : ' +'}</span>
          </button>
        </>
      )}
    </div>
  );
}
