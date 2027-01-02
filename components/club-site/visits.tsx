'use client';
// Counts the site's pages with Vercel Web Analytics; the layout mounts it only for a visit that counts
// (lib/club-site/visits.ts). VisitsSwitch is the visitor's no, on /legal.
import { createVisits, onVisitsOff, setVisitsOff, visitsOff } from '@f-ck/lubekit/visits';
import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { PITCH_ORIGINS } from '@/lib/club-site/pitch-ticket';
import { countedPage } from '@/lib/club-site/visits';

const visits = createVisits(countedPage);

/** inside the club's pitch, tells it which page is on, by its counted name: a profile, never whose. The frame is on the domain
 *  of the page around it (directory, components/company/pitch/frame-address.ts), and only that one hears it */
function tellPitch(path: string): void {
  const page = countedPage(path);
  const pitch = PITCH_ORIGINS.find(origin => location.hostname.endsWith(`.${new URL(origin).hostname}`));
  if (page && pitch && parent !== window && !visitsOff()) parent.postMessage({ pitchPage: page }, pitch);
}

export function Visits() {
  const path = usePathname();
  useEffect(() => {
    visits.count(path);
    tellPitch(path);
  }, [path]);
  return null;
}

export function VisitsSwitch({ off: no, on: yes, isOff }: { off: string; on: string; isOff: string }) {
  const off = useSyncExternalStore(onVisitsOff, visitsOff, () => false);
  return (
    <div className="grid gap-2">
      <button type="button" onClick={() => setVisitsOff(!off)} className="inline-flex min-h-11 items-center justify-self-start rounded-sm text-ui font-semibold underline underline-offset-4">
        {off ? yes : no}
      </button>
      <p role="status" className="text-ui text-muted-foreground">
        {off ? isOff : ''}
      </p>
    </div>
  );
}
