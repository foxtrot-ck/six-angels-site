import { cn } from '@/lib/utils';

/** within the worker's stated hours as the page was rendered */
export function AvailableBadge({ className, label = 'Available now' }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex h-7 items-center gap-1.5 rounded-full bg-card/95 px-2.5 text-small font-semibold text-foreground shadow-sm backdrop-blur-sm', className)}>
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-positive opacity-50 [animation-duration:2.4s]" />
        <span className="relative size-2 rounded-full bg-positive" />
      </span>
      {label}
    </span>
  );
}
