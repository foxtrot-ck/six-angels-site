'use client';
// Her page as one long scroll under a head that stays: who she is, and the names of the sections as light underlined
// labels. Shared by the open sheet (sheet-shell.tsx) and the profile screen beside her (phone-profile.tsx), so a long
// page reads the same in every layout.
//
// The labels are places in the scroll, not separate pages: a tap goes to that section, and scrolling moves the
// underline. After a tap the underline stays on the tapped label until the reader scrolls themselves, because the last
// sections can be too short to reach the top. Everything inside is server-rendered and handed in.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { currentSection } from '@/lib/club-site/current-section';
import { usePhone } from './phone-state';
import c from './phone.module.css';

export interface PhoneSection {
  id: string;
  title: string;
  node: ReactNode;
}

/** a section is the current one once its top is this close under the head */
const LINE_PX = 72;

export function SectionScroll({ head, sections, label, onSection }: {
  /** who she is, above the labels */
  head: ReactNode;
  sections: PhoneSection[];
  /** what the row of labels is called for a screen reader */
  label: string;
  /** the current section changed, by a tap or by scrolling */
  onSection?: (index: number) => void;
}) {
  const { still } = usePhone();
  const [at, setAt] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLElement>(null);
  const live = useRef({ at: 0, tapped: false });

  const move = useCallback(
    (i: number) => {
      if (live.current.at === i) return;
      live.current.at = i;
      setAt(i);
      onSection?.(i);
    },
    [onSection],
  );

  // the current label stays in view where the row is wider than the screen; only the row scrolls, never the page
  useEffect(() => {
    const row = labels.current;
    const button = row?.children[at] as HTMLElement | undefined;
    if (!row || !button) return;
    row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
  }, [at, still]);

  const tops = () => {
    const el = scroller.current;
    if (!el) return [];
    const from = el.getBoundingClientRect().top - el.scrollTop;
    return Array.from(el.children, child => child.getBoundingClientRect().top - from);
  };
  const onScroll = () => {
    const el = scroller.current;
    if (!el || live.current.tapped) return;
    move(currentSection(tops(), el.scrollTop, el.scrollHeight - el.clientHeight, LINE_PX));
  };
  const show = (i: number) => {
    live.current.tapped = true;
    move(i);
    scroller.current?.scrollTo({ top: i === 0 ? 0 : tops()[i], behavior: still ? 'auto' : 'smooth' });
  };
  const byHand = () => {
    live.current.tapped = false;
  };

  return (
    <>
      <div className={c.pinned}>
        {head}
        <nav ref={labels} className={c.sectionTabs} aria-label={label} data-sideways="">
          {sections.map((s, i) => (
            <button key={s.id} type="button" aria-current={i === at ? 'true' : undefined} onClick={() => show(i)}>
              {s.title}
            </button>
          ))}
        </nav>
      </div>
      <div ref={scroller} className={c.sections} onScroll={onScroll} onWheel={byHand} onTouchMove={byHand} onPointerDown={byHand} onKeyDown={byHand}>
        {sections.map(s => (
          <div key={s.id} className={c.section} data-section={s.id}>
            {s.node}
          </div>
        ))}
      </div>
    </>
  );
}
