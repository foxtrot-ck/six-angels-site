// The studio as an empty room: a wall lit by one soft lamp, a floor that starts where the wall curves into it, and
// the air closing in at the corners. It is the ground of every page. The chrome paints it once behind everything
// (`fixed`; angels-chrome.tsx), and the two screens that cover the page, her stage (evening/her-stage.tsx) and her page
// on a phone (phone/phone-profile.tsx), stand her in the same room. Its greys are the theme's --room-* tokens.
import { cn } from '@/lib/utils';
import s from './studio-room.module.css';

export function StudioRoom({ fixed = false, className }: { fixed?: boolean; className?: string }) {
  return (
    <div className={cn(s.room, className)} data-fixed={fixed ? '' : undefined} aria-hidden>
      <div className={s.set} />
    </div>
  );
}
