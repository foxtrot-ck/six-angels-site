'use client';
// The top bar's language menu (desk-bar.tsx): one small button with the current language's code, and the club's
// languages under it, each by its own name (Deutsch, English, …). Choosing one sets the language cookie
// (lib/club-site/entry-actions.ts) and redraws the page, as the footer's switch does (footer-language.tsx).
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from 'react';
import { setClubLanguage } from '@/lib/club-site/entry-actions';
import d from './desk.module.css';

/** a language by its own name: "Deutsch", "English", "Français" */
function ownName(code: string): string {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code);
    return name ? name.charAt(0).toLocaleUpperCase(code) + name.slice(1) : code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

export function LanguageMenu({ languages, current, label }: { languages: string[]; current: string; label: string }) {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    // the current language first under the hand
    root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      setOpen(false);
      return;
    }
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const items = [...(root.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (at + step + items.length) % items.length;
    items[to]?.focus();
  };

  const choose = (l: string) => {
    close();
    if (l === current) return;
    start(async () => {
      await setClubLanguage(l);
      router.refresh();
    });
  };

  return (
    <div ref={root} className={d.lang} onKeyDown={onKeyDown} aria-busy={pending || undefined}>
      <button
        ref={button}
        type="button"
        className={d.langButton}
        aria-label={`${label}: ${ownName(current)}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(o => !o)}
      >
        <span aria-hidden>{current.toUpperCase()}</span>
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} className={d.langList}>
          {languages.map(l => (
            <button key={l} type="button" role="menuitemradio" aria-checked={l === current} lang={l} tabIndex={-1} onClick={() => choose(l)}>
              <span>{ownName(l)}</span>
              <small aria-hidden>{l.toUpperCase()}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
