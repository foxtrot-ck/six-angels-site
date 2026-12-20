'use client';

import { XIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;

export function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn('fixed inset-0 z-[60] bg-scrim duration-3 ease-out data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0', className)}
      {...props}
    />
  );
}

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /** hide the built-in close button when the content brings its own */
  showClose?: boolean;
  /** the close button's screen-reader label (default English) */
  closeLabel?: string;
  overlayClassName?: string;
};

/** a centred dialog for large screens (small screens get a Sheet: components/ui/responsive-dialog.tsx) */
export function DialogContent({ className, children, showClose = true, closeLabel, overlayClassName, ...props }: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-[60] flex max-h-[calc(100dvh-4rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg bg-card text-card-foreground shadow-lg outline-none',
          // content placed straight inside (not in DialogBody), as the studio and operator do, gets the body's padding
          'pb-6 has-[>[data-slot=dialog-body]]:pb-0 has-[>[data-slot=dialog-footer]]:pb-0 [&>:not([data-slot])]:mx-6 [&>:not([data-slot])]:mt-4 [&>:not([data-slot])]:shrink-0',
          'duration-2 ease-out data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.97] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98]',
          className,
        )}
        {...props}
      >
        {children}
        {showClose && <DialogCloseButton className="absolute top-4 right-4" label={closeLabel} />}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

export function DialogCloseButton({ className, label = 'Close' }: { className?: string; label?: string }) {
  return (
    <DialogPrimitive.Close data-slot="dialog-close" className={cn('grid size-9 place-items-center rounded-full text-foreground transition-colors duration-1 hover:bg-muted', className)}>
      <XIcon className="size-[18px]" aria-hidden />
      <span className="sr-only">{label}</span>
    </DialogPrimitive.Close>
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" className={cn('flex flex-col gap-1 border-b px-6 pt-6 pb-5 pr-16 text-left', className)} {...props} />;
}

export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-body" className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5', className)} {...props} />;
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer" className={cn('mt-6 flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end', className)} {...props} />;
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn('font-display text-[1.5rem] leading-8 tracking-heading', className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn('text-ui text-muted-foreground', className)} {...props} />;
}
