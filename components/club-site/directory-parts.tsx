// The directory's own parts on a club page inside the club's own shell (6 Angels: the girls list, her page, a house).
// The mark lets the club's theme give them their measure (themes/angels/theme.css, [data-parts="directory"]) while the
// shell around them keeps its own; the layout measures follow the shell's top bar (64px from 768px) and its margins.
import type { ReactNode } from 'react';
import s from './directory-parts.module.css';

export function DirectoryParts({ children, ownFooter }: { children: ReactNode; ownFooter?: boolean }) {
  return (
    <div data-parts="directory" className={s.parts} data-own-foot={ownFooter ? '' : undefined}>
      {children}
    </div>
  );
}
