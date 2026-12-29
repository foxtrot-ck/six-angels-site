'use client';
// The moving parts of the evening prototype (evening-page.tsx), ported from vreni-site's her page
// (components/club-site/frame/pdp.tsx, after Esther's product page) and cut to what this page needs:
//
//   Highlights   three photos she picks, bordered squares; any of them opens the gallery at that photo
//   Gallery      full screen, every photo she has (one or forty): the chosen one large and whole, the rest as tiles in
//                the same row, arrows, a counter, swipe, arrow keys, Escape; a native <dialog>, so focus and the inert
//                page come with it
//   Offers       the few things she chose to show first, then the whole of her list behind one button, opening in place
//   Questions    Vreni's ruled rows: mono capitals, a plus that turns into a minus, the answer opening in 0.45s
//
// A generated photo carries its label wherever it is shown. Reduced motion: nothing slides or opens slowly.
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { PhotoMedia } from './photo-media';
import s from './evening.module.css';

export interface EveningPhoto {
  src: string;
  /** a larger copy for the gallery */
  full?: string;
  /** the same photo as a landscape picture, for computers (photo-media.tsx) */
  wide?: string;
  alt: string;
  width?: number;
  height?: number;
  aiLabel?: string;
  /** `src` is an ordinary clip, not a picture (photo-media.tsx) */
  video?: boolean;
}

/* ---------------------------------------------------------------- highlights + gallery ---------------------------------------------------------------- */

export function Highlights({ photos, picks, labels }: { photos: EveningPhoto[]; picks: number[]; labels: { open: string; all: string; close: string; prev: string; next: string; gallery: string } }) {
  const [at, setAt] = useState<number | null>(null);
  const shown = picks.flatMap(i => (photos[i] ? [{ i, ph: photos[i] }] : [])).slice(0, 3);
  if (!photos.length) return null;
  return (
    <>
      <ul className={s.highlights}>
        {shown.map(({ i, ph }, n) => (
          <li key={ph.src}>
            <button type="button" className={s.square} onClick={() => setAt(i)} aria-haspopup="dialog" aria-label={`${ph.alt}: ${labels.open}`}>
              <PhotoMedia photo={ph} lazy className={s.cover} />
              {ph.aiLabel && <span className={s.ai}>{ph.aiLabel}</span>}
              {n === shown.length - 1 && photos.length > shown.length && <span className={s.more}>+{photos.length - shown.length}</span>}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={s.textButton} onClick={() => setAt(shown[0]?.i ?? 0)} aria-haspopup="dialog">
        {labels.all.replace('{n}', String(photos.length))} →
      </button>
      <Gallery photos={photos} at={at} onClose={() => setAt(null)} onMove={setAt} labels={labels} />
    </>
  );
}

export function Gallery({ photos, at, onClose, onMove, labels }: { photos: EveningPhoto[]; at: number | null; onClose: () => void; onMove: (i: number) => void; labels: { close: string; prev: string; next: string; gallery: string } }) {
  const ref = useRef<HTMLDialogElement>(null);
  const x0 = useRef<number | null>(null);
  const n = photos.length;
  const cur = at !== null ? photos[at] : undefined;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (at !== null && !d.open) d.showModal();
    if (at === null && d.open) d.close();
  }, [at]);

  const step = useCallback((dir: number) => at !== null && onMove((at + dir + n) % n), [at, n, onMove]);

  return (
    <dialog
      ref={ref}
      className={s.gallery}
      aria-label={labels.gallery}
      onClose={onClose}
      onKeyDown={e => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      onPointerDown={e => {
        // along the foot of a clip lie its own controls: dragging there moves through the clip, not to the next photo
        const clip = e.target instanceof HTMLVideoElement ? e.target.getBoundingClientRect() : null;
        x0.current = clip && e.clientY > clip.bottom - 72 ? null : e.clientX;
      }}
      onPointerUp={e => {
        if (x0.current === null) return;
        const dx = e.clientX - x0.current;
        x0.current = null;
        if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
      }}
    >
      {at !== null && cur && (
        <>
          <button type="button" className={s.veil} aria-label={labels.close} onClick={onClose} tabIndex={-1} />
          <figure className={s.galleryPhoto}>
            <PhotoMedia key={cur.src} photo={cur} full large wide className={s.contain} />
            {cur.aiLabel && <figcaption className={s.ai}>{cur.aiLabel}</figcaption>}
          </figure>
          {n > 1 && (
            <div className={s.galleryTiles}>
              {photos.map((ph, i) => (
                <button key={ph.src} type="button" className={s.galleryTile} aria-current={i === at || undefined} aria-label={`${i + 1} / ${n}`} onClick={() => onMove(i)}>
                  <PhotoMedia photo={ph} tile className={s.cover} />
                </button>
              ))}
            </div>
          )}
          <p className={s.galleryCount} aria-live="polite">
            {at + 1} / {n}
          </p>
          {n > 1 && (
            <>
              <button type="button" className={s.galleryArrow} data-side="left" aria-label={labels.prev} onClick={() => step(-1)}>
                <Arrow left />
              </button>
              <button type="button" className={s.galleryArrow} data-side="right" aria-label={labels.next} onClick={() => step(1)}>
                <Arrow />
              </button>
            </>
          )}
          <button type="button" className={s.galleryClose} aria-label={labels.close} title={labels.close} onClick={onClose} autoFocus>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </>
      )}
    </dialog>
  );
}

function Arrow({ left = false }: { left?: boolean }) {
  return (
    <svg viewBox="0 0 30 16" width="30" height="16" aria-hidden style={left ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M0 8h28M21 1c1.5 3.5 4 6 8 7-4 1-6.5 3.5-8 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/* ---------------------------------------------------------------- offers ---------------------------------------------------------------- */

/** her chosen few in large type, her whole list one click away: open and complete, never a wall */
export function Offers({ picked, all, labels }: { picked: { label: string; note?: string }[]; all: { label: string; note?: string }[]; labels: { title: string; lead: string; show: string; hide: string } }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={s.offers}>
      <p className={s.kicker}>{labels.title}</p>
      <ul className={s.offerPicks}>
        {picked.map(o => (
          <li key={o.label}>
            <span>{o.label}</span>
            {o.note && <small>{o.note}</small>}
          </li>
        ))}
      </ul>
      {all.length > picked.length && (
        <>
          <button type="button" className={s.textButton} aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
            {(open ? labels.hide : labels.show).replace('{n}', String(all.length))} {open ? '−' : '+'}
          </button>
          <div id={id} className={s.fold} data-on={open ? '' : undefined} inert={!open}>
            <div className={s.foldInner}>
              <p className={s.small}>{labels.lead}</p>
              <ul className={s.offerAll}>
                {all.map(o => (
                  <li key={o.label}>
                    {o.label}
                    {o.note && <small> · {o.note}</small>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- offers, as an index (the stage) ---------------------------------------------------------------- */

/** The stage's offers (after Velour's lookbook index and Service rows in the Construct Design library): her chosen
 *  few as numbered rows on hairlines, one always open, showing its note and one of her photos in a fixed frame below,
 *  so the list never changes height. The pointer or the keyboard opens another; her whole list stays one click away. */
export function OfferIndex({ picked, all, photos, labels }: { picked: { label: string; note?: string }[]; all: { label: string; note?: string }[]; photos: EveningPhoto[]; labels: { title: string; lead: string; show: string; hide: string } }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const id = useId();
  const photoOf = (i: number) => (photos.length ? photos[i % photos.length] : undefined);
  return (
    <div className={s.offerIndex}>
      <p className={s.kicker}>{labels.title}</p>
      <ul className={s.offerRows}>
        {picked.map((o, i) => (
          <li key={o.label} data-on={i === at ? '' : undefined}>
            <button type="button" aria-expanded={i === at} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)}>
              <span className={s.offerNo}>{String(i + 1).padStart(2, '0')}</span>
              <span className={s.offerName}>{o.label}</span>
              <span className={s.offerArrow} aria-hidden>
                →
              </span>
            </button>
            {o.note && <small>{o.note}</small>}
          </li>
        ))}
      </ul>
      {photos.length > 0 && (
        <div className={s.offerPhoto} aria-hidden>
          {picked.map((o, i) => {
            const ph = photoOf(i);
            return ph ? (
              <span key={o.label} data-on={i === at ? '' : undefined}>
                <PhotoMedia photo={ph} lazy className={s.cover} />
                {ph.aiLabel && <span className={s.ai}>{ph.aiLabel}</span>}
              </span>
            ) : null;
          })}
        </div>
      )}
      {all.length > picked.length && (
        <>
          <button type="button" className={s.textButton} aria-expanded={open} aria-controls={id} onClick={() => setOpen(v => !v)}>
            {(open ? labels.hide : labels.show).replace('{n}', String(all.length))} {open ? '−' : '+'}
          </button>
          <div id={id} className={s.fold} data-on={open ? '' : undefined} inert={!open}>
            <div className={s.foldInner}>
              <p className={s.small}>{labels.lead}</p>
              <ul className={s.offerAll}>
                {all.map(o => (
                  <li key={o.label}>
                    {o.label}
                    {o.note && <small> · {o.note}</small>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- facts, set large (the stage) ---------------------------------------------------------------- */

/** Her facts set like a title page (after Figure rows): the one fact that is a bare number (her age) as one big light
 *  figure, the rest on hairlines below, set larger than the scrolling page's list. Nothing is added to what she gave. */
export function FactRows({ facts }: { facts: { k: string; v: string }[] }) {
  const figure = facts.find(f => /^\d+$/.test(f.v.trim()));
  const rest = facts.filter(f => f !== figure);
  return (
    <div className={s.factRows}>
      {figure && (
        <p className={s.factFigure}>
          <span>{figure.v}</span>
          <small>{figure.k}</small>
        </p>
      )}
      <dl>
        {rest.map(f => (
          <div key={f.k}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------------------------------------------------------------- questions ---------------------------------------------------------------- */

export function Questions({ items }: { items: { title: string; body: ReactNode }[] }) {
  const base = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  if (!items.length) return null;
  return (
    <div className={s.faq}>
      {items.map((it, i) => {
        const on = open.has(i);
        const id = `${base}-${i}`;
        return (
          <div key={it.title} className={s.faqItem}>
            <h3 className={s.faqHead}>
              <button
                type="button"
                className={s.faqToggle}
                aria-expanded={on}
                aria-controls={id}
                onClick={() =>
                  setOpen(prev => {
                    const next = new Set(prev);
                    if (next.has(i)) next.delete(i);
                    else next.add(i);
                    return next;
                  })
                }
              >
                <span>{it.title}</span>
                <span className={s.plus} data-on={on ? '' : undefined} aria-hidden>
                  <i />
                  <i />
                </span>
              </button>
            </h3>
            <div id={id} className={s.fold} data-on={on ? '' : undefined} inert={!on}>
              <div className={s.foldInner}>
                <div className={s.faqBody}>{it.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
