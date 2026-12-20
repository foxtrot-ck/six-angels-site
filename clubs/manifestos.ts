// Each club's manifesto (clubs/<id>/manifesto.ts), by club id. A club without one has no /manifesto page (404).
import type { ClubManifesto } from '@/lib/club-site/manifesto';

export const CLUB_MANIFESTOS: Readonly<Record<string, ClubManifesto>> = {
};
