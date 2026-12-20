// Where she stands on the club's roster, as a small line: a green dot when she is in today.
import type { RosterLine } from '@/lib/club-site/roster';
import { rosterLineText } from '@/lib/club-site/roster';
import { cn } from '@/lib/utils';

export function RosterChip({ line, locale, style = 'short', className }: { line: RosterLine | null; locale: string; style?: 'short' | 'long'; className?: string }) {
  const text = rosterLineText(line, locale, style);
  if (!text) return null;
  const today = line?.kind === 'now' || line?.kind === 'later';
  return (
    <span className={cn('inline-flex max-w-full items-center gap-2 text-small', today ? 'font-semibold text-foreground' : 'text-muted-foreground', className)} data-roster-line={line?.kind}>
      <span aria-hidden className={cn('size-2 shrink-0 rounded-full', today ? 'bg-positive' : 'bg-muted-foreground/50')} />
      <span className="truncate">{text}</span>
    </span>
  );
}
