'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

/** a page failed to render: say so plainly and offer a retry and the way home */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page-width flex max-w-[calc(44rem+2*var(--gutter))] flex-col items-center py-24 text-center md:py-32">
      <p className="label text-muted-foreground">Something went wrong</p>
      <h1 className="mt-5 font-display text-title text-balance">This page could not be shown.</h1>
      <p className="mt-5 text-lead text-pretty text-muted-foreground">It is on our side, not yours. Trying again usually works; if it does not, the site itself is still there.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Back to the start</Link>
        </Button>
      </div>
    </main>
  );
}
