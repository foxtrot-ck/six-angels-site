// What the twin (twin/README.md) says about itself in place of the club's facts. Everything else in clubs/six-angels/config.ts
// holds for the twin too, so a switch turned on there is on here.
import type { ClubSiteConfig } from '../lib/club-site/config';

export const TWIN_FACTS: Partial<ClubSiteConfig> = {
  name: '6 Shapes',
  // an unassigned Swiss number
  contact: { template: 'central', phone: '+41790000000', whatsapp: '+41790000000' },
  operator: { name: 'Example Operator GmbH', address: 'Musterstrasse 1, 3600 Thun', email: 'hello@example.com' },
  directoryOrigin: 'https://example.com',
  // no gateway fills the days: invented figures, invented days
  exampleProfiles: true,
  exampleRoster: true,
};
