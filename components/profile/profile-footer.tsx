import Link from 'next/link';
import { Flag, LifeBuoy } from 'lucide-react';
import { reportUrl } from '@/lib/directory/profile-view';

interface ProfileFooterProps {
  profileId: string;
  name: string;
  /** where Report goes (default: this site's /report); a club site sends it to the directory's */
  reportHref?: string;
  /** where Help goes (default: /help) */
  helpHref?: string;
  labels?: { report: string; help: string };
}

/** the end of a listing page: report this profile (no account needed, /report) and help (/help) */
export function ProfileFooter({ profileId, name, reportHref, helpHref = '/help', labels }: ProfileFooterProps) {
  return (
    <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rule pt-6 text-ui text-muted-foreground" data-testid="profile-footer">
      <Link href={reportHref ?? reportUrl('', profileId)} rel="nofollow noopener" aria-label={`${labels?.report ?? 'Report this profile'}: ${name}`} className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-1 hover:text-foreground" data-testid="profile-report">
        <Flag className="size-4" aria-hidden />
        {labels?.report ?? 'Report this profile'}
      </Link>
      <Link href={helpHref} className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors duration-1 hover:text-foreground">
        <LifeBuoy className="size-4" aria-hidden />
        {labels?.help ?? 'Help and advice'}
      </Link>
    </div>
  );
}
