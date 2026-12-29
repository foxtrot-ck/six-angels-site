'use client';
// The "stage" profile layout (an option of a profile page, default off; first used by the club lab for 6 Angels):
// below 1024px her photos fill the screen and step like stories (a bar per photo; tap the left or right side, or
// swipe; ← → on a keyboard; they never move by themselves), and the profile is a sheet over them. At rest the sheet
// shows only her name (and age), her roster or availability line and the call button beside the name; the message
// button stays pinned at the foot. Everything else (the page's own profile parts, given as children) waits below
// the fold and fades in as the sheet comes up: drag it (use-sheet.ts: spring, rubber band), tap the name or the
// grabber, or move the keyboard into it. From 1024px one large photo stage, sticky, beside the profile column.
// Without JavaScript the photos and the profile simply stack and the page scrolls.
import { ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState, ViewTransition, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { ProfilePhoto } from '@/components/directory/profile-photo';
import { ContactLink } from '@/components/club-site/contact-link';
import { monogramOf } from '@/lib/club-site/monogram';
import { fillLabel, PROFILE_LABELS } from '@/lib/directory/profile-labels';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { cn } from '@/lib/utils';
import type { StageLabels } from './stage-labels';
import s from './stage-profile.module.css';
import { sentFrom } from './motion';
import { useSheet } from './use-sheet';

/** the width from which the stage is a column beside the profile, not a sheet */
const PLAIN = '(min-width: 1024px)';
/** the id of the sheet's scrolling content (the section bar follows it) and of her name block (the bar shows after it) */
export const STAGE_SCROLLER = 'stage-sheet';
export const STAGE_HEAD = 'stage-head';

export interface StageProfileProps {
  photos: ProfileMedia[];
  name: string;
  age?: string | number;
  /** her roster or availability line, under the name */
  line?: ReactNode;
  /** the round call button beside the name */
  call?: { href: string; label: string };
  back: { href: string; label: string };
  /** a small quiet note on the photos, beside the count (a placeholder photo says so) */
  note?: string;
  /** pinned at the foot: the message button */
  dock?: ReactNode;
  /** the section bar (StickySectionNav with `scroller`), placed at the sheet's top edge */
  nav?: ReactNode;
  labels?: StageLabels;
  /** the rest of the profile (the page's own parts) */
  children: ReactNode;
}

export function StageProfile({ photos, name, age, line, call, back, note, dock, nav, labels: t = PROFILE_LABELS, children }: StageProfileProps) {
  const router = useRouter();
  const { root, head, scroller, dock: dockRef, top, raised, springTo, handlers } = useSheet(PLAIN);
  const [photo, setPhoto] = useState(0);
  const n = photos.length;

  const go = useCallback((d: 1 | -1) => setPhoto(i => Math.max(0, Math.min(n - 1, i + d))), [n]);
  const tap = useRef({ x: 0, y: 0, id: -1 });
  const onStageDown = (e: PointerEvent<HTMLDivElement>) => {
    tap.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  // a press that leaves the stage is over: its release elsewhere is never heard
  const onStageLeave = () => {
    tap.current.id = -1;
  };
  const onStageUp = (e: PointerEvent<HTMLDivElement>) => {
    if (tap.current.id !== e.pointerId) return;
    tap.current.id = -1;
    if ((e.target as HTMLElement).closest('button,a')) return;
    const dx = e.clientX - tap.current.x;
    const dy = e.clientY - tap.current.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      // raised, a tap on the photo above the sheet lowers it
      if (raised && !window.matchMedia(PLAIN).matches) return springTo(false);
      const r = e.currentTarget.getBoundingClientRect();
      go(e.clientX - r.left < r.width * 0.35 ? -1 : 1);
    }
  };
  const onStageKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else return;
    e.preventDefault();
  };

  const onBack = (e: MouseEvent<HTMLAnchorElement>) => {
    // came from a page of this site: go back to it (the list keeps its place and its filter); else the link's address
    if (sentFrom(document.referrer, window.location.origin) && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  };

  // without JavaScript: no sheet, the photos and the profile stack and the page scrolls
  const noScript = `<style>.${s.root}{position:static;overflow:visible;background:none}.${s.stage}{position:relative;height:70svh;transform:none;filter:none}.${s.sheet}{position:static;transform:none;height:auto;padding-top:1.5rem}.${s.grab}{display:none}.${s.scroller}{overflow:visible;padding-bottom:2rem;touch-action:auto}.${s.rest}{opacity:1}.${s.dock}{position:sticky;background:var(--background)}</style>`;

  return (
    <div ref={root} className={s.root} data-raised={raised || undefined} data-stage-profile="">
      <noscript dangerouslySetInnerHTML={{ __html: noScript }} />
      <div className={s.stage} role="group" aria-roledescription="carousel" aria-label={fillLabel(t.photosOf, { name })} tabIndex={0} onPointerDown={onStageDown} onPointerUp={onStageUp} onPointerLeave={onStageLeave} onPointerCancel={onStageLeave} onKeyDown={onStageKey}>
        {n === 0 && (
          // no photo: her typographic monogram holds the stage (the pitch image treatment), never a substituted picture
          <div className={s.photo} data-on data-testid="profile-monogram" role="img" aria-label={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--viewer, rgba(127,127,127,0.18))' }}>
            <span className="font-display" style={{ fontSize: 'clamp(4rem, 18vw, 8rem)', lineHeight: 1, letterSpacing: '0.08em', opacity: 0.4 }} aria-hidden>
              {monogramOf(name)}
            </span>
          </div>
        )}
        {photos.map((m, i) => {
          const img = <ProfilePhoto media={m} fallbackAlt={fillLabel(t.photoOf, { i: i + 1, name })} decorative={i !== photo} sizes="(min-width: 1024px) 50vw, 100vw" eager={i < 2} />;
          return (
            <div key={m.id} className={s.photo} data-on={i === photo || undefined} aria-hidden={i !== photo} role="group" aria-roledescription="slide" aria-label={fillLabel(t.slideOf, { i: i + 1, n })}>
              {i === 0 ? (
                // the card's first photo morphs into the stage (the card carousel uses the same name)
                <ViewTransition name={`photo-${m.id}`} share="morph" default="none">
                  {img}
                </ViewTransition>
              ) : (
                img
              )}
            </div>
          );
        })}
        {n > 1 && (
          <>
            <div className={s.bars} aria-hidden>
              {photos.map((m, i) => (
                <span key={m.id} className={s.bar} data-on={i === photo || undefined} data-seen={i < photo || undefined}>
                  <i />
                </span>
              ))}
            </div>
            <button type="button" className={cn(s.round, s.arrow)} data-side="prev" aria-label={t.previousPhoto} disabled={photo === 0} onClick={() => go(-1)}>
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <button type="button" className={cn(s.round, s.arrow)} data-side="next" aria-label={t.nextPhoto} disabled={photo === n - 1} onClick={() => go(1)}>
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </>
        )}
        <span className="sr-only" aria-live="polite">
          {n > 0 ? fillLabel(t.photoOf, { i: photo + 1, name }) : name}
        </span>
      </div>

      <div ref={top} className={s.topRow}>
        <Link href={back.href} className={s.round} aria-label={back.label} onClick={onBack}>
          <ChevronLeft aria-hidden className="size-6" />
        </Link>
        {note && <span className={cn(s.count, 'font-mono text-micro')}>{note}</span>}
        {n > 1 && (
          <span className={cn(s.count, 'font-mono text-micro')} aria-hidden>
            {photo + 1}/{n}
          </span>
        )}
      </div>

      <div className={s.sheet} role="region" aria-label={name} {...handlers}>
        <button type="button" className={s.grab} aria-expanded={raised} aria-controls={STAGE_SCROLLER} aria-label={fillLabel(raised ? t.lower : t.raise, { name })} onClick={() => springTo(!raised)} />
        {nav && <div className={s.navSlot}>{nav}</div>}
        <div ref={scroller} id={STAGE_SCROLLER} className={s.scroller}>
          <div ref={head} id={STAGE_HEAD} className={cn(s.head, call && s.headCall)}>
            <div className="flex min-w-0 items-baseline gap-2.5">
              <h1 className="min-w-0 font-display text-[length:var(--stage-name,2.25rem)] leading-none text-balance lg:text-title">{name}</h1>
              {age ? <span className="text-[1.5rem] font-medium tracking-tight text-muted-foreground lg:text-[2rem]">{age}</span> : null}
            </div>
            {line && <div className="mt-2 text-ui lg:mt-3">{line}</div>}
            {call && (
              <ContactLink href={call.href} className={s.call} aria-label={call.label}>
                <Phone aria-hidden className="size-5" />
              </ContactLink>
            )}
          </div>
          <div className={s.rest}>{children}</div>
        </div>
      </div>

      {dock && (
        <div ref={dockRef} className={s.dock}>
          {dock}
        </div>
      )}
    </div>
  );
}

