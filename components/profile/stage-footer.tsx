// The quiet footer at the end of the stage layout's sheet (stage-profile.tsx) on a phone, where the site's own footer
// sits behind the full-screen stage: what of it matters on her page, in the page's words (links such as the imprint
// and privacy page; lines such as "Adults only" or a one-time notice). Hidden from 1024px, where the site's footer
// runs under the page.
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function StageFooter({ links, notes, className }: { links: { href: string; label: string }[]; notes: string[]; className?: string }) {
  if (!links.length && !notes.length) return null;
  return (
    <footer className={cn('mt-12 grid gap-3 border-t border-rule pt-6 text-small text-muted-foreground lg:hidden', className)} data-testid="stage-footer">
      {links.length > 0 && (
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-foreground underline-offset-4 hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
      {notes.map(n => (
        <p key={n} className="text-pretty">
          {n}
        </p>
      ))}
    </footer>
  );
}
