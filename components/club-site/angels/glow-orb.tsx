'use client';
// Glow's icon, the orb Matthew picked (2026-12-24): a ball of warm light, drawn only with round gradients
// (glow-orb.module.css). While Glow thinks it runs faster, without a jump, and its halo is brighter. Decoration only.
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import s from './glow-orb.module.css';

export function GlowOrb({ thinking, className }: { thinking: boolean; className?: string }) {
  const orb = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    orb.current?.getAnimations({ subtree: true }).forEach(a => a.updatePlaybackRate(thinking ? 3.5 : 1));
  }, [thinking]);
  return (
    <span ref={orb} className={cn(s.orb, className)} data-thinking={thinking || undefined} aria-hidden>
      <b />
      <span>
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}
