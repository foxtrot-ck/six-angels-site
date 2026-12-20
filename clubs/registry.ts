// Every club this codebase can be deployed as (CLUB_SITE=<id>). Configs only: no React, no Node APIs, so
// next.config.ts, proxy.ts and the tests can import it. A club's own home page is registered in clubs/homes.tsx.
import type { ClubSiteConfig } from '../lib/club-site/config';
import sixAngels from './six-angels/config';

export const CLUB_CONFIGS: Readonly<Record<string, ClubSiteConfig>> = {
  [sixAngels.id]: sixAngels,
};
