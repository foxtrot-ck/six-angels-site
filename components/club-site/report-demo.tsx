'use client';
// Report in a pitch preview (club-sites shared fix pack §6): a demo modal that sends nothing, in place of a
// live report link to a staging directory. In the live version the report goes to f-ck.co and the house.
import { Flag } from 'lucide-react';
import { useRef } from 'react';
import { clubStrings } from '@/lib/club-site/i18n';

export function ReportDemoButton({ locale, name, className }: { locale: string; name?: string; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = clubStrings(locale);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className={className} data-testid="profile-report-demo">
        <Flag className="size-4" aria-hidden />
        {t.report}
        {name && <span className="sr-only">: {name}</span>}
      </button>
      <dialog
        ref={ref}
        aria-labelledby="report-demo-title"
        onClick={e => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(92vw,420px)] rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-lg backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <form method="dialog" className="grid gap-4">
          <h2 id="report-demo-title" className="font-display text-heading">
            {t.reportDemoTitle}
          </h2>
          <p className="text-body text-pretty text-muted-foreground">{t.reportDemoText}</p>
          <button value="close" autoFocus className="inline-flex min-h-11 items-center justify-center justify-self-start rounded-pill border px-5 text-ui font-semibold">
            {t.closeDemo}
          </button>
        </form>
      </dialog>
    </>
  );
}
