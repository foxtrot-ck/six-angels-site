// The contact actions of her page on a phone: Write and Call, and one line on cost beside them. One part for both
// layouts; a layout only chooses the shape: "row" (the cost line left, Call round, Write a pill: the foot of the
// sheet), "stack" (full-width buttons under the cost line: the Write screen) or "icons" (two round buttons and no cost
// line: the head of her profile screen). Write is the only filled accent
// control on the page. Write opens the chat where there is one,
// else WhatsApp (../chat-link.tsx); Call is a plain tel: link.
import { ChatLink } from '../chat-link';
import { ContactLink } from '../contact-link';
import type { EveningProfile } from '../evening/evening-page';
import type { EveningWords } from '../evening/words';
import type { PhoneWords } from './words';
import c from './phone.module.css';

export function ContactActions({ p, w, pw, shape }: { p: EveningProfile; w: EveningWords; pw: PhoneWords; shape: 'row' | 'stack' | 'icons' }) {
  return (
    <div className={c.contact} data-shape={shape}>
      {shape !== 'icons' && (
        <div className={c.cost}>
          <p className={c.costTitle}>{pw.cost.title}</p>
          <p className={c.costSub}>{shape === 'stack' ? pw.cost.note : pw.cost.sub}</p>
        </div>
      )}
      <div className={c.acts}>
        {p.call && (
          <ContactLink href={p.call} className={c.call} aria-label={shape === 'stack' ? undefined : w.call} data-action="call">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2Z" />
            </svg>
            {shape === 'stack' && <span>{w.call}</span>}
          </ContactLink>
        )}
        {p.write && (
          <ChatLink href={p.write} className={c.write} data-action="write" aria-label={w.write(p.name)}>
            {shape === 'icons' ? (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 19 16.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5Z" />
              </svg>
            ) : shape === 'stack' ? (
              w.write(p.name)
            ) : (
              pw.write
            )}
          </ChatLink>
        )}
      </div>
    </div>
  );
}
