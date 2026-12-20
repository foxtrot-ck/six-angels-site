'use client';

import { Dialog as DialogPrimitive } from 'radix-ui';
import { useRef, type ComponentProps, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';
import { DialogCloseButton, DialogOverlay, DialogPortal } from './dialog';

/** how far (px) or how fast (px/ms) a downward drag of the handle has to go to close the sheet */
const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 0.5;

type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /** called when the handle is dragged down far or fast enough */
  onDragClose: () => void;
  showClose?: boolean;
};

/**
 * A bottom sheet for small screens: a Radix dialog (focus trap, Escape, aria-modal, scroll lock) that slides up from
 * the bottom, respects the safe area, and closes when its handle is dragged down.
 */
export function SheetContent({ className, children, onDragClose, showClose = true, ...props }: SheetContentProps) {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; t: number } | null>(null);

  const move = (offset: number) => {
    if (panel.current) panel.current.style.transform = offset > 0 ? `translateY(${offset}px)` : '';
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { y: event.clientY, t: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (panel.current) panel.current.style.transition = 'none';
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current) move(event.clientY - drag.current.y);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start || !panel.current) return;
    const distance = event.clientY - start.y;
    const velocity = distance / Math.max(1, event.timeStamp - start.t);
    panel.current.style.transition = '';
    if (distance > CLOSE_DISTANCE || velocity > CLOSE_VELOCITY) onDragClose();
    else move(0);
  };

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={panel}
        className={cn(
          'fixed inset-x-0 bottom-0 z-[60] mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-xl bg-card pb-[env(safe-area-inset-bottom)] text-card-foreground shadow-lg outline-none',
          'transition-transform duration-3 ease-sheet data-[state=open]:animate-[sheet-in_var(--duration-3)_var(--ease-sheet)] data-[state=closed]:animate-[sheet-out_var(--duration-2)_var(--ease-in-out)]',
          className,
        )}
        {...props}
      >
        <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} className="flex h-6 shrink-0 cursor-grab touch-none items-end justify-center" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-foreground/20" />
        </div>
        {children}
        {showClose && <DialogCloseButton className="absolute top-4 right-3" />}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}
