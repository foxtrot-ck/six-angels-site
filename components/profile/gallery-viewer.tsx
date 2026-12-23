'use client';

import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { ProfileMedia } from '@/lib/directory/profile-view';
import { GalleryViewerStage } from './gallery-viewer-stage';
import { fillLabel, PROFILE_LABELS, type ProfileLabels } from '@/lib/directory/profile-labels';

interface GalleryViewerProps {
  photos: ProfileMedia[];
  name: string;
  open: boolean;
  /** the photo shown */
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** gives the keyboard's focus back to the page once the viewer is gone */
  onReturnFocus: () => void;
  /** the fixed words (default: the directory's English) */
  labels?: ProfileLabels;
}

/** the full-screen viewer: swipe or arrow keys, Home / End, click to zoom on large screens, thumbnails, Escape */
export function GalleryViewer({ photos, name, open, index, onIndexChange, onClose, onReturnFocus, labels: t = PROFILE_LABELS }: GalleryViewerProps) {
  return (
    <Dialog open={open} onOpenChange={next => !next && onClose()}>
      <DialogContent
        showClose={false}
        onOpenAutoFocus={event => event.preventDefault()}
        onCloseAutoFocus={event => {
          event.preventDefault();
          onReturnFocus();
        }}
        overlayClassName="bg-viewer"
        className="top-0 left-0 h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none bg-viewer p-0 text-white shadow-none data-[state=open]:zoom-in-100"
      >
        <DialogTitle className="sr-only">{fillLabel(t.photosOf, { name })}</DialogTitle>
        <DialogDescription className="sr-only">{t.viewerHelp}</DialogDescription>
        {open && <GalleryViewerStage photos={photos} name={name} labels={t} initialIndex={index} onIndexChange={onIndexChange} />}
      </DialogContent>
    </Dialog>
  );
}
