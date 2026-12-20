'use client';
// The phone app's large title (6 Angels, below 768px): a mono line and the screen's name set large under the status
// bar; once the name has scrolled under the top edge, a slim solid bar with the name small takes its place, as on an
// iPhone. Nothing is drawn where the status bar is: the bar only keeps the safe area dark.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import a from './app.module.css';

export function AppTitle({ title, kicker, sub, children }: { title: string; kicker?: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // the bar is 44px under the safe area: the title counts as gone once its lower half is under it
    const io = new IntersectionObserver(([e]) => setCompact(!!e && !e.isIntersecting && e.boundingClientRect.top < 80), { rootMargin: '-56px 0px 0px 0px', threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <div className={a.top} data-compact={compact || undefined} aria-hidden>
        <span className={a.topTitle}>{title}</span>
      </div>
      <header className={a.head}>
        {kicker ? <p className={`${a.kicker} ${a.mono}`}>{kicker}</p> : null}
        <h1 ref={ref} className={a.large}>
          {title}
        </h1>
        {sub ? <p className={a.sub}>{sub}</p> : null}
        {children}
      </header>
    </>
  );
}
