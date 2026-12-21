// "Go there", not "contact": the main action on her page. On phones a bar fixed to the bottom (in place of the
// directory's contact bar): whether she is in today ("In today until 02:00", "Next in: Friday", or nothing), the
// club's address with a directions link as the first action, a message to the club (the private chat, with the
// number as the fallback) as the second. From 1024px the same in the card beside the profile.
import { MapPin, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { CentralAction } from '@/lib/club-site/contact';
import { demoSafeTelHref, phoneText } from '@/lib/club-site/contact';
import { clubStrings, fill } from '@/lib/club-site/i18n';
import type { RosterLine } from '@/lib/club-site/roster';
import { messageWords } from '@/lib/club-site/message-words';
import { MessageButton } from './message-button';
import { RosterChip } from './roster-chip';

export interface GoThereProps {
  name: string;
  locale: string;
  line: RosterLine | null;
  /** one line: "Teststrasse 1, 0000 Test City" */
  address?: string;
  directions?: string | null;
  action: CentralAction | null;
}

function ActionButton({ action, locale, className, size }: { action: CentralAction; locale: string; className?: string; size?: 'lg' | 'default' }) {
  return (
    <Button asChild size={size} className={className}>
      {/* WhatsApp while the club's private chat is not built (MessageButton) */}
      <MessageButton locale={locale} phone={action.number} whatsapp={action.whatsapp} context={action.text} demo={action.demo} data-testid="central-action">
        <MessageCircle aria-hidden />
        {messageWords(locale).message}
      </MessageButton>
    </Button>
  );
}

export function GoThereBar({ name, locale, line, address, directions, action }: GoThereProps) {
  const t = clubStrings(locale);
  return (
    <aside aria-label={fill(t.goThere, { name })} className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" data-testid="go-there-bar">
      <div className="page-width flex min-h-[4.75rem] items-center justify-between gap-3 py-2.5">
        <div className="min-w-0 space-y-0.5">
          <RosterChip line={line} locale={locale} style="long" className="flex" />
          {address && (
            <p className="truncate text-small text-muted-foreground">
              <MapPin aria-hidden className="mr-1 inline size-3.5 align-[-2px]" />
              {address}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {directions && (
            <Button asChild variant="outline" size="icon" className="size-11">
              <a href={directions} target="_blank" rel="noopener noreferrer" aria-label={t.directions}>
                <MapPin aria-hidden />
              </a>
            </Button>
          )}
          {action && <ActionButton action={action} locale={locale} />}
        </div>
      </div>
    </aside>
  );
}

export function GoThereCard({ name, locale, line, address, directions, action, children }: GoThereProps & { children?: ReactNode }) {
  const t = clubStrings(locale);
  return (
    <aside aria-labelledby="go-heading" className="sticky top-[calc(var(--header-height)+1.5rem)]" data-testid="go-there-card">
      <div className="rounded-card border bg-card p-6">
        <h2 id="go-heading" className="font-display text-[1.5rem] leading-8">
          {fill(t.goThere, { name })}
        </h2>
        <RosterChip line={line} locale={locale} style="long" className="mt-3 flex text-ui" />
        {address && (
          <p className="mt-4 flex items-start gap-2 text-ui">
            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {address}
          </p>
        )}
        <div className="mt-5 grid gap-2.5">
          {directions && (
            <Button asChild variant="outline" size="lg">
              <a href={directions} target="_blank" rel="noopener noreferrer">
                <MapPin aria-hidden />
                {t.directions}
              </a>
            </Button>
          )}
          {action && <ActionButton action={action} locale={locale} size="lg" />}
        </div>
        {action && (
          <p className="mt-4 text-small text-muted-foreground">
            {action.demo ? (
              <span className="font-medium text-foreground" data-testid="demo-contact">
                {t.demoContact}
              </span>
            ) : (
              <a href={demoSafeTelHref(action.number)!} className="font-medium text-foreground tabular-nums underline-offset-4 hover:underline">
                {phoneText(action.number)}
              </a>
            )}
            <span className="block">{t.centralNote}</span>
          </p>
        )}
        {children}
      </div>
    </aside>
  );
}
