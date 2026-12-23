import type { ClubView } from '@/lib/directory/club-view';

type Fee = NonNullable<NonNullable<ClubView['prices']>['guestFees']>[number];

/** what a guest pays the house itself, also where each worker sets her own prices: the entry, any other fee under its own name, and all in one line */
export function feesOf(prices: ClubView['prices'], shown: boolean): { entry?: Fee; others: Fee[]; text: string } {
  const fees = shown ? (prices?.guestFees ?? []) : [];
  const entry = fees.find(f => f.key === 'entry');
  return { entry, others: fees.filter(f => f !== entry), text: fees.map(f => `${f.label.label} ${f.price}`).join(', ') };
}
