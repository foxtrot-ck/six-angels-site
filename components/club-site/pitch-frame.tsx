// The pitch frame (club-sites shared fix pack §2): a slim strip above the guest hero on every pitch deployment,
// saying whose preview this is and that the profiles are samples until each worker approves, with the way to the
// owner layer (/for-the-house). Preview only: rendered by the chrome when the site is a pitch (isPitchSite).
import Link from 'next/link';
import { clubStrings, fill } from '@/lib/club-site/i18n';

export function PitchFrame({ club, locale }: { club: string; locale: string }) {
  const t = clubStrings(locale);
  const chips = [t.chipHerWords, t.chipHerConsent, t.chipNoCut, t.chipPhotosLabelled, t.chipPrivateNumber];
  return (
    <div className="border-b border-rule bg-muted/60" data-pitch-frame="">
      <div className="page-width flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2.5 text-small">
        <p className="min-w-0 flex-1 text-pretty text-muted-foreground">{fill(t.pitchStrip, { club })}</p>
        <Link href="/for-the-house" className="inline-flex min-h-8 shrink-0 items-center rounded-sm font-semibold underline-offset-4 hover:underline">
          {t.pitchStripLink} →
        </Link>
      </div>
      <div className="page-width flex flex-wrap gap-1.5 pb-2.5" data-testid="pitch-trust-chips">
        {chips.map(chip => (
          <span key={chip} className="inline-flex items-center rounded-pill border px-2.5 py-0.5 text-small font-medium text-muted-foreground">
            {chip}
          </span>
        ))}
      </div>
    </div>
  );
}
