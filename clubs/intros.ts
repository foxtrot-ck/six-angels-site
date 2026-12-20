// Each club's own intro lines (clubs/<id>/intro.ts), by club id. A club without them gets the entry screen alone:
// the age question and the language choice (components/club-site/intro).
import type { ClubIntroWords } from '@/components/club-site/intro/club-intro';

export const CLUB_INTROS: Readonly<Record<string, ClubIntroWords>> = {
};
