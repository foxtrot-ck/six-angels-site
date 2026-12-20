// Each club's house info (clubs/<id>/house.ts, lib/club-site/house.ts), by club id; the Becane club page reads it. A
// club without one shows its record only.
import type { HouseInfo } from '../lib/club-site/house';

export const CLUB_HOUSES: Readonly<Record<string, HouseInfo>> = {
};
