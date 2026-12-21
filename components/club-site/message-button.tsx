'use client';
// The club's "Message" button: one place for it, on every club site. Where the club has a WhatsApp number the
// button is a WhatsApp link with the first message prefilled (the way the club is actually reached today);
// without one it opens a small sheet saying the private chat is not built yet, with the club's number as the
// way to reach it meanwhile. When the chat exists, this component opens it instead (same props), and no call
// site changes.
// TODO(chat): replace the sheet with the club's own private messaging; `context` is the prefilled first message.
import { useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { demoSafeTelHref, phoneText, whatsappHref } from '@/lib/club-site/contact';
import { clubStrings } from '@/lib/club-site/i18n';
import { messageWords } from '@/lib/club-site/message-words';


export interface MessageButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  locale: string;
  /** the club's number, for the call fallback; without it the sheet only explains */
  phone?: string | null;
  /** the club's WhatsApp number: with one, the button links to WhatsApp (first message prefilled) instead of
   *  opening the not-yet-built-chat sheet; a placeholder number never links (whatsappHref refuses it) */
  whatsapp?: string | null;
  /** the first message the chat will be prefilled with (names her and the day); unused until the chat exists */
  context?: string;
  /** 'club' reads "Message the club" */
  to?: 'club' | 'her';
  /** placeholder contact data (a pitch preview): the sheet says so and offers no call (fix pack §3) */
  demo?: boolean;
  'data-testid'?: string;
  children?: ReactNode;
}

export function MessageButton({ locale, phone, whatsapp, context, to = 'her', demo = false, children, className, onClick, 'data-testid': testId, ...rest }: MessageButtonProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const w = messageWords(locale);
  const wa = !demo ? whatsappHref(whatsapp ?? undefined, context) : null;
  if (wa) {
    return (
      <a href={wa} target="_blank" rel="noopener noreferrer" className={className} data-message-context={context} data-message-button="" data-testid={testId} style={{ cursor: 'pointer', textDecoration: 'none', ...rest.style }} onClick={onClick as React.MouseEventHandler<HTMLAnchorElement> | undefined}>
        {children ?? (to === 'club' ? w.club : w.message)}
      </a>
    );
  }
  return (
    <>
      {/* a button takes the browser's font; a club's own classes still win over this (:where has no weight), and so do
          the theme's utilities (bg-primary text-primary-foreground through <Button asChild>): the rule sits in the base
          layer, under them, where an unlayered rule would beat every layered utility and leave ink on an ink pill */}
      <style href="message-button" precedence="default">{'@layer base{:where(button[data-message-button]){font:inherit;color:inherit}}'}</style>
      <button
        type="button"
        {...rest}
        data-testid={testId}
        className={className}
        data-message-context={context}
        data-message-button=""
        style={{ cursor: 'pointer', ...rest.style }}
        onClick={e => {
          onClick?.(e);
          if (!e.defaultPrevented) ref.current?.showModal();
        }}
      >
        {children ?? (to === 'club' ? w.club : w.message)}
      </button>
      <dialog
        ref={ref}
        aria-labelledby="message-sheet-title"
        onClick={e => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(92vw,420px)] rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-lg backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        style={{ color: 'var(--popover-foreground, #fff)', background: 'var(--popover, #1f1f1f)' }}
      >
        <form method="dialog" style={{ display: 'flex', flexDirection: 'column', gap: 16, textAlign: 'left' }}>
          <h2 id="message-sheet-title" style={{ margin: 0, fontSize: 24, lineHeight: 1.1, fontWeight: 500, letterSpacing: '-0.03em' }}>
            {w.title}
          </h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: '24px', opacity: 0.7 }}>{demo ? clubStrings(locale).demoContact : w.text}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {phone && !demo && demoSafeTelHref(phone) && (
              <a href={demoSafeTelHref(phone)!} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 20px', borderRadius: 999, background: 'var(--primary, #0063e1)', color: 'var(--primary-foreground, #fff)', textDecoration: 'none', fontWeight: 600 }}>
                {w.call} {phoneText(phone)}
              </a>
            )}
            <button value="close" autoFocus style={{ minHeight: 44, padding: '0 20px', borderRadius: 999, border: '1px solid var(--border, #ffffff1f)', background: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
              {w.close}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
