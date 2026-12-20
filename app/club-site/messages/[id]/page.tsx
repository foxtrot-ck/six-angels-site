// /messages/<id> of a club deployment: one conversation of the messages preview (6 Angels only; a MOCK with no
// backend, see components/club-site/angels/messages-mock.ts): with her (her slug) or with the club ("club").
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppInbox, AppThread, MessagesSplit } from '@/components/club-site/angels/app-messages';
import { mockThreads } from '@/components/club-site/angels/messages-mock';
import { PageTransition } from '@/components/site/page-transition';
import { angelsWords } from '@/clubs/six-angels/words';
import { clubOnly } from '@/lib/club-site/guard';
import { isClubMode } from '@/lib/club-site/mode';
import { clubPageData } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isClubMode()) return {};
  const { id } = await params;
  const data = await clubPageData();
  const thread = data.site.config.chrome === 'angels' ? mockThreads(data).find(t => t.id === id) : undefined;
  return { title: thread ? thread.name : 'Not found' };
}

export default async function ThreadPage({ params }: Props) {
  clubOnly();
  const { id } = await params;
  const data = await clubPageData();
  if (data.site.config.chrome !== 'angels') notFound();
  const thread = mockThreads(data).find(t => t.id === id);
  if (!thread) notFound();
  const w = angelsWords(data.locale).app;
  const threads = mockThreads(data);
  return (
    <PageTransition>
      <MessagesSplit
        pane="thread"
        list={<AppInbox threads={threads} current={thread.id} labels={{ title: w.messages.title, preview: w.messages.preview, unread: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => w.messages.unread(n)) }} />}
      >
      <AppThread
        thread={thread}
        timeZone={data.site.timezone}
        locale={data.locale}
        labels={{ back: w.back, typing: w.messages.typing, placeholder: w.messages.placeholder, send: w.messages.send, preview: w.messages.preview, quick: w.messages.quick, reply: w.messages.reply, profile: w.open }}
      />
      </MessagesSplit>
    </PageTransition>
  );
}
