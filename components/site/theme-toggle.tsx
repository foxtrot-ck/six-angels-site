'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

const subscribe = () => () => {};

/**
 * the theme is only known in the browser: nothing is marked as chosen until hydration. `inverted` sits it on an
 * inverted surface (the footer): a hairline track, the chosen option filled with the inverted text colour
 */
export function ThemeToggle({ inverted = false }: { inverted?: boolean }) {
  const { theme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <div role="radiogroup" aria-label="Theme" className={cn('inline-flex items-center gap-0.5 rounded-pill p-1', inverted ? 'border border-surface-inverted-foreground/25' : 'bg-muted')}>
      {THEMES.map(({ value, label, icon: Icon }) => {
        const checked = hydrated && theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={label}
            onClick={() => setTheme(value)}
            className={cn(
              'grid size-9 place-items-center rounded-pill transition-[background-color,color,box-shadow] duration-2',
              inverted
                ? cn('text-surface-inverted-foreground/70 hover:text-surface-inverted-foreground', checked && 'bg-surface-inverted-foreground text-surface-inverted hover:text-surface-inverted')
                : cn('text-muted-foreground hover:text-foreground', checked && 'bg-card text-foreground shadow-sm'),
            )}
          >
            <Icon className="size-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
