import { cn } from '@/lib/utils';

/**
 * The visible "AI-generated" label of a generated image (ProfileMedia.aiLabel, already in the view's language). Sits
 * in a corner of the photo's positioned parent; never interactive, so it does not get in the way of a link or a tap.
 */
export function AiBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span data-testid="ai-badge" className={cn('pointer-events-none absolute top-2 right-2 z-[1] rounded-pill bg-black/65 px-2 py-0.5 text-micro font-semibold text-white backdrop-blur-sm', className)}>
      {label}
    </span>
  );
}
