// MOCK: the messages preview of 6 Angels (/messages, app-messages.tsx). Messaging is the next feature on the roadmap
// and there is no backend yet: nothing here is sent, stored or received. The conversations are invented for the
// preview, built from the women the site already shows (her name, photo and roster line) and the club's own words
// (clubs/six-angels/words.ts `app.messages`); every page that shows them says "messages are not sent yet". Replace this
// file with the real inbox when the chat exists. Pure.
import { angelsWords } from '@/clubs/six-angels/words';
import { orderGirls, type ClubPageData } from '@/lib/club-site/page-data';
import { rosterLineText } from '@/lib/club-site/roster';
import { appGirls, faceSrc } from './app-data';

export interface MockMessage {
  id: string;
  me: boolean;
  text: string;
  /** "20:14", the club's wall clock */
  time: string;
}

export interface MockThread {
  /** her slug, or "club" */
  id: string;
  name: string;
  face?: string;
  photo?: { url: string; width?: number; alt: string };
  line?: string | null;
  live?: boolean;
  /** her page */
  href?: string;
  unread: number;
  messages: MockMessage[];
}

export const CLUB_THREAD = 'club';

/** the preview's conversations: the first three women (in today first) and the club */
export function mockThreads(data: ClubPageData): MockThread[] {
  const w = angelsWords(data.locale).app.messages;
  const clock = (minutesAgo: number) => new Intl.DateTimeFormat(data.locale, { hour: '2-digit', minute: '2-digit', timeZone: data.site.timezone }).format(new Date(data.now.getTime() - minutesAgo * 60_000));
  const { today, rest } = orderGirls(data.girls);
  const order = [...today, ...rest].slice(0, 3);
  const girls = appGirls(data, order);
  const hers: MockThread[] = girls.map((g, i) => {
    const at = 6 + i * 47;
    const long = rosterLineText(order[i]!.line, data.locale, 'long');
    return {
      id: g.slug,
      name: g.name,
      face: g.photo ? faceSrc(g.photo.url) : undefined,
      photo: g.photo ? { url: g.photo.url, width: g.photo.width, alt: g.photo.alt } : undefined,
      line: g.when,
      live: g.live,
      href: `/girls/${g.slug}`,
      unread: i === 0 ? 2 : i === 1 ? 1 : 0,
      messages: [
        { id: 'a', me: true, text: w.opener(g.name), time: clock(at + 9) },
        { id: 'b', me: false, text: w.herFirst, time: clock(at + 1) },
        ...(long ? [{ id: 'c', me: false, text: w.herLine(long), time: clock(at) }] : []),
      ],
    };
  });
  const club: MockThread = {
    id: CLUB_THREAD,
    name: data.site.config.name,
    unread: 0,
    messages: [
      { id: 'a', me: false, text: w.clubFirst, time: clock(26 * 60) },
      { id: 'b', me: true, text: w.clubAsk, time: clock(25 * 60) },
      { id: 'c', me: false, text: w.clubAnswer, time: clock(25 * 60 - 3) },
    ],
  };
  return [...hers, club];
}
