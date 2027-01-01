'use client';
// MOCK: the messages preview of 6 Angels (/messages and /messages/<id>; the conversations come from messages-mock.ts).
// There is no backend: what you type is appended on this screen only and is gone on reload; the answer that follows is
// scripted. Both screens say so ("Preview: messages are not sent yet"). The inbox (conversation rows, unread badges)
// and a thread on her photo (after Construct Design's photo-thread: her name heavy on the picture, glass bubbles on a
// blurred sheet, white ones for you, typing dots, quick replies, a composer). TODO(chat): the real inbox replaces this.
import { KEEPS } from '@/clubs/six-angels/names';
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ArrowUpIcon, BackIcon } from './app-icons';
import { markMessagesSeen } from './app-shell';
import { LogoSymbol } from '@/components/club-site/angels/club-logo';
import { AppTitle } from './app-title';
import type { MockMessage, MockThread } from './messages-mock';
import a from './app.module.css';
import m from './messages.module.css';

/** localStorage: the ids of the preview's threads that have been opened (their badge goes) */
const READ_KEY = KEEPS.read;
const READ_EVENT = 'angels-threads-read';
const subscribe = (cb: () => void) => {
  window.addEventListener('storage', cb);
  window.addEventListener(READ_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(READ_EVENT, cb);
  };
};
const readRaw = () => {
  try {
    return window.localStorage.getItem(READ_KEY) ?? '';
  } catch {
    return '';
  }
};
const readSet = (raw: string) => new Set(raw.split(',').filter(Boolean));
function markRead(id: string) {
  try {
    const set = readSet(readRaw());
    set.add(id);
    window.localStorage.setItem(READ_KEY, [...set].join(','));
  } catch {
    /* private mode: the badge simply stays */
  }
  window.dispatchEvent(new Event(READ_EVENT));
}

/**
 * from 768px up the inbox and a conversation side by side (the list left, the thread right); on a phone the list is its
 * own screen and a thread fills the screen, so the list beside a thread is not drawn there (`pane`)
 */
export function MessagesSplit({ list, pane, children }: { list: ReactNode; pane: 'thread' | 'empty'; children: ReactNode }) {
  return (
    <div className={m.split} data-pane={pane}>
      <div className={m.splitList}>{list}</div>
      <div className={m.splitPane}>{children}</div>
    </div>
  );
}

export function AppInbox({ threads, labels, current }: { threads: MockThread[]; labels: { title: string; preview: string; unread: string[] }; current?: string }) {
  const read = readSet(useSyncExternalStore(subscribe, readRaw, () => ''));
  useEffect(() => markMessagesSeen(), []);
  return (
    <div className={cn(a.app, m.inbox)}>
      <AppTitle title={labels.title} />
      <p className={m.preview}>{labels.preview}</p>
      <ul className={m.list}>
        {threads.map(t => {
          const last = t.messages.at(-1);
          const unread = read.has(t.id) ? 0 : t.unread;
          return (
            <li key={t.id}>
              <Link href={`/messages/${t.id}`} className={m.rowLink} data-unread={unread || undefined} aria-current={t.id === current ? 'page' : undefined}>
                <span className={m.avatar}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a 256 px copy of her cover */}
                  {t.face ? <img src={t.face} alt="" /> : <span className={m.mark}><LogoSymbol /></span>}
                  {t.live && <span className={m.live} aria-hidden />}
                </span>
                <span className={m.rowText}>
                  <span className={m.rowTop}>
                    <span className={m.rowName}>{t.name}</span>
                    {last && <span className={m.rowTime}>{last.time}</span>}
                  </span>
                  <span className={m.rowBottom}>
                    <span className={m.rowLast}>{last?.text}</span>
                    {unread > 0 && (
                      <span className={m.badge} aria-label={labels.unread[Math.min(unread, labels.unread.length - 1)]}>
                        {unread}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface AppThreadLabels {
  back: string;
  typing: string;
  placeholder: string;
  send: string;
  preview: string;
  quick: string[];
  reply: string;
  profile: string;
}

export function AppThread({ thread, labels, timeZone, locale }: { thread: MockThread; labels: AppThreadLabels; timeZone: string; locale: string }) {
  const [log, setLog] = useState<(MockMessage & { fresh?: boolean })[]>(thread.messages);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState('');
  const list = useRef<HTMLOListElement>(null);
  const timers = useRef<number[]>([]);
  const seq = useRef(0);
  const answering = useRef(false);

  useEffect(() => {
    markRead(thread.id);
    markMessagesSeen();
    const t = timers.current;
    return () => t.forEach(id => window.clearTimeout(id));
  }, [thread.id]);

  // the newest message stays in view
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: log.length > thread.messages.length ? 'smooth' : 'auto' });
  }, [log.length, typing, thread.messages.length]);

  const clock = () => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date());

  const send = (body: string) => {
    const words = body.trim();
    if (!words) return;
    setLog(l => [...l, { id: `me-${++seq.current}`, me: true, text: words, time: clock(), fresh: true }]);
    setText('');
    // one scripted answer at a time, also before the dots show
    if (answering.current) return;
    answering.current = true;
    // MOCK: a scripted answer, so the preview shows how a reply arrives
    timers.current.push(window.setTimeout(() => setTyping(true), 700));
    timers.current.push(
      window.setTimeout(() => {
        answering.current = false;
        setTyping(false);
        setLog(l => [...l, { id: `them-${++seq.current}`, me: false, text: labels.reply, time: clock(), fresh: true }]);
      }, 2300),
    );
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  return (
    <div className={m.thread}>
      <div className={cn(m.photo, !thread.photo && m.noPhoto)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- club pictures never go through /_next/image (README "Photos") */}
        {thread.photo ? <img src={thread.photo.url} alt={thread.photo.alt} /> : null}
      </div>
      <div className={m.top}>
        <Link href="/messages" className={m.round} aria-label={labels.back}>
          <BackIcon size={24} />
        </Link>
        {thread.href && thread.face && (
          <Link href={thread.href} className={m.hostChip}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a 256 px copy of her cover */}
            <img src={thread.face} alt="" />
            {labels.profile}
          </Link>
        )}
      </div>
      <div className={m.title}>
        <h1 className={m.name}>{thread.name}</h1>
        {thread.line && (
          <p className={m.status}>
            {thread.live && <i aria-hidden />}
            {thread.line}
          </p>
        )}
      </div>

      <div className={m.sheet}>
        <ol ref={list} className={m.log} aria-live="polite">
          {log.map(msg => (
            <li key={msg.id} className={m.msg} data-me={msg.me || undefined} data-fresh={msg.fresh || undefined}>
              <p className={m.bubble}>{msg.text}</p>
              <span className={m.meta}>{msg.time}</span>
            </li>
          ))}
          {typing && (
            <li className={m.msg} aria-label={`${thread.name} ${labels.typing}`}>
              <span className={m.dots} aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </li>
          )}
        </ol>
        <div className={m.foot}>
          <div className={m.quick}>
            {labels.quick.map(q => (
              <button key={q} type="button" className={m.quickBtn} onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
          <form className={m.field} onSubmit={onSubmit}>
            <input className={m.input} value={text} onChange={e => setText(e.target.value)} placeholder={labels.placeholder} aria-label={labels.placeholder} enterKeyHint="send" autoComplete="off" />
            <button type="submit" className={m.send} data-on={text.trim() ? '' : undefined} aria-label={labels.send}>
              <ArrowUpIcon size={18} />
            </button>
          </form>
          <p className={m.note}>{labels.preview}</p>
        </div>
      </div>
    </div>
  );
}
