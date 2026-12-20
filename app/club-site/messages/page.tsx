// /messages of a club deployment: the messages preview (6 Angels only; a MOCK with no backend, see
// components/club-site/angels/messages-mock.ts). Only clubs with the angels chrome have it; elsewhere it answers 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppInbox, MessagesSplit } from '@/components/club-site/angels/app-messages';
import { mockThreads } from '@/components/club-site/angels/messages-mock';
import { PageTransition } from '@/components/site/page-transition';
import { angelsWords } from '@/clubs/six-angels/words';
import { clubOnly } from '@/lib/club-site/guard';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return isClubMode() ? { title: angelsWords(await clubLocale()).app.messages.title } : {};
}

export default async function MessagesPage() {
  clubOnly();
  const data = await clubPageData();
  if (data.site.config.chrome !== 'angels') notFound();
  const w = angelsWords(data.locale).app.messages;
  return (
    <PageTransition>
      <MessagesSplit pane="empty" list={<AppInbox threads={mockThreads(data)} labels={{ title: w.title, preview: w.preview, unread: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => w.unread(n)) }} />}>
        <p>{w.pick}</p>
      </MessagesSplit>
    </PageTransition>
  );
}
