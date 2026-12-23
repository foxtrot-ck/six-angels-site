'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { currentSection, scrollToShow } from './motion';
import { fillLabel, PROFILE_LABELS } from '@/lib/directory/profile-labels';

export interface SectionLink {
  id: string;
  label: string;
}

interface StickySectionNavProps {
  name: string;
  sections: SectionLink[];
  /** the element after which the bar appears (the gallery) */
  showAfterId: string;
  /** the bar's name, {name} (default: the directory's English) */
  sectionsOf?: string;
  /**
   * the id of the scrolling element the sections are in, when it is not the page (the stage layout's sheet): while
   * that element scrolls, the bar sits at its top edge (absolute, in a positioned slot the layout gives) and follows
   * its scroll; while it does not (from 1024px), the bar is fixed to the window as usual
   */
  scroller?: string;
}

/** a section counts as current once its top passes this line (px from the top of the viewport) */
const ACTIVE_LINE_PX = 140;

/**
 * Once the gallery has scrolled away, the header gives way to the profile's sections, with the current one marked and
 * kept in view in the strip.
 */
export function StickySectionNav({ name, sections, showAfterId, sectionsOf = PROFILE_LABELS.sectionsOf, scroller }: StickySectionNavProps) {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(sections[0]?.id);
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const box = scroller ? document.getElementById(scroller) : null;
    const update = () => {
      // the line the content passes under: the scrolling element's top edge, or the window's
      const own = box && getComputedStyle(box).overflowY !== 'visible' ? box : null;
      const edge = own ? own.getBoundingClientRect().top : 0;
      const anchor = document.getElementById(showAfterId);
      setVisible(!!anchor && anchor.getBoundingClientRect().bottom < edge);
      const tops = sections.flatMap(({ id }) => {
        const element = document.getElementById(id);
        return element ? [{ id, top: element.getBoundingClientRect().top }] : [];
      });
      const page = own ?? document.documentElement;
      setActive(currentSection(tops, edge + ACTIVE_LINE_PX, page.scrollTop + page.clientHeight >= page.scrollHeight - 4) ?? sections[0]?.id);
    };
    const frame = window.requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    box?.addEventListener('scroll', update, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      box?.removeEventListener('scroll', update);
    };
  }, [sections, showAfterId, scroller]);

  useEffect(() => {
    // the bar's own row, never the page: scrollIntoView would also move what is around it
    const link = active ? links.current[active] : null;
    const row = link?.parentElement;
    if (link && row) row.scrollLeft += scrollToShow(row.getBoundingClientRect(), link.getBoundingClientRect());
  }, [active]);

  if (sections.length === 0) return null;
  return (
    <div
      inert={!visible}
      className={cn(
        scroller ? 'absolute inset-x-0 top-0 lg:fixed' : 'fixed inset-x-0 top-0',
        'z-[55] h-(--header-height) border-b border-rule bg-background transition-[transform,opacity] duration-3 ease-out',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0',
      )}
    >
      <div className="page-width flex h-full items-center gap-6">
        <p className="hidden shrink-0 font-display text-[1.125rem] lg:block">{name}</p>
        <nav aria-label={fillLabel(sectionsOf, { name })} className="scrollbar-none -mx-(--gutter) flex h-full min-w-0 items-center gap-1 overflow-x-auto px-(--gutter) lg:mx-0 lg:px-0">
          {sections.map(section => (
            <a
              key={section.id}
              ref={element => {
                links.current[section.id] = element;
              }}
              href={`#${section.id}`}
              // in a sheet, move its content without a history entry: the back button still leaves the page
              onClick={
                scroller
                  ? event => {
                      const target = document.getElementById(section.id);
                      if (!target) return;
                      event.preventDefault();
                      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                      target.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
                    }
                  : undefined
              }
              aria-current={active === section.id ? 'location' : undefined}
              className={cn(
                'flex h-9 shrink-0 items-center rounded-pill px-4 text-ui font-medium whitespace-nowrap transition-colors duration-2 ease-out',
                active === section.id ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {section.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
