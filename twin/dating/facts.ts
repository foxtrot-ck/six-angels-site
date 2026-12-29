// What "Ufer" (German for shore), the dating flavour of the twin (twin/README.md), says about itself. The
// operator and the addresses that lead nowhere are the ones "6 Shapes" has.
import type { ClubSiteConfig } from '../../lib/club-site/config';
import { TWIN_FACTS } from '../facts';

export const DATING_FACTS: Partial<ClubSiteConfig> = {
  ...TWIN_FACTS,
  name: 'Ufer',
  // nobody to reach: "Write" and "Call" say that this is a design demo, and no number is on any page
  contact: { template: 'demo' },
  contentFolder: 'twin/dating/content',
  publicId: 'ufer',
  // the guide's address opens "How it works" in a twin, which has its own link already
  noGuide: true,
};
