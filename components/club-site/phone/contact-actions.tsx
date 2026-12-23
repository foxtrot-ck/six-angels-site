// The contact actions of her page on a phone: Write and Call, and one line on cost beside them. One part for both
// layouts; a layout only chooses the shape: "row" (the cost line left, Call round, Write a pill: the foot of the
// sheet) or "stack" (full-width buttons under the cost line: the Write screen). Write is the only filled accent
// control on the page. Write opens the chat where there is one,
// else WhatsApp (../chat-link.tsx); Call is a plain tel: link.
import { ChatLink } from '../chat-link';
import type { EveningProfile } from '../evening/evening-page';
import type { EveningWords } from '../evening/words';
import type { PhoneWords } from './words';
import c from './phone.module.css';

export function ContactActions({ p, w, pw, shape }: { p: EveningProfile; w: EveningWords; pw: PhoneWords; shape: 'row' | 'stack' }) {
  return (
    <div className={c.contact} data-shape={shape}>
      <div className={c.cost}>
        <p className={c.costTitle}>{pw.cost.title}</p>
        <p className={c.costSub}>{shape === 'stack' ? pw.cost.note : pw.cost.sub}</p>
      </div>
      <div className={c.acts}>
        {p.call && (
          <a href={p.call} className={c.call} aria-label={shape === 'row' ? w.call : undefined} data-action="call">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2Z" />
            </svg>
            {shape === 'stack' && <span>{w.call}</span>}
          </a>
        )}
        {p.write && (
          <ChatLink href={p.write} className={c.write} data-action="write" aria-label={w.write(p.name)}>
            {shape === 'stack' ? w.write(p.name) : pw.write}
          </ChatLink>
        )}
      </div>
    </div>
  );
}
