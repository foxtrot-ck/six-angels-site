'use client';
// The landing's top bar on a phone (6 Angels, below 768px): nothing over the hero; once the hero's name has scrolled
// under the top edge, the slim solid bar with "Heute" takes its place, as the other tabs' large titles do (app-title.tsx).
import { useEffect, useState } from 'react';
import a from './app.module.css';

export function LandingBar({ title, watch }: { title: string; watch: string }) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = document.getElementById(watch);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCompact(!!e && !e.isIntersecting && e.boundingClientRect.top < 80), { rootMargin: '-56px 0px 0px 0px', threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);
  return (
    <div className={a.top} data-compact={compact || undefined} aria-hidden>
      <span className={a.topTitle}>{title}</span>
    </div>
  );
}
