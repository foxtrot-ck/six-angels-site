'use client';

import type { ReactNode } from 'react';
import { useMediaQuery } from '@/lib/ui/use-media-query';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog';
import { SheetContent } from './sheet';

interface ResponsiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** the scrolling part and, optionally, a footer: use DialogBody / DialogFooter */
  children: ReactNode;
  className?: string;
}

/** a centred dialog from 768px, a bottom sheet below it: the same content, the thumb-reachable container */
export function ResponsiveDialog({ open, onOpenChange, title, description, children, className }: ResponsiveDialogProps) {
  const large = useMediaQuery('(min-width: 768px)');
  const header = (
    <DialogHeader className={large ? undefined : 'pt-2'}>
      <DialogTitle>{title}</DialogTitle>
      {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
    </DialogHeader>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {large ? (
        <DialogContent className={className}>
          {header}
          {children}
        </DialogContent>
      ) : (
        <SheetContent onDragClose={() => onOpenChange(false)}>
          {header}
          {children}
        </SheetContent>
      )}
    </Dialog>
  );
}
