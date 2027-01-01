// 6 Angels: private flats around Lake Zurich, in Aargau and in Zurich (6angels.ch). The pitch after rekki.com's look
// (themes/angels, components/club-site/angels). The club facts (clubs/six-angels/content/club.json) are from the
// public site and are not in git; the women shown are invented example profiles (the test club's placeholder plates
// under new names), never the club's own women, whose consent we do not have.
import { ALL_SECTIONS, type ClubSiteConfig } from '../../lib/club-site/config';
import { DATING_FACTS } from '../../twin/dating/facts';
import { TWIN_FACTS } from '../../twin/facts';
import { twinFlavour } from '../../twin/flavour';

const config: ClubSiteConfig = {
  id: 'six-angels',
  name: '6 Angels',
  theme: 'angels',
  // her page on phones: 'sheet' (one sheet grows over her) or 'tabs' (her profile and Write a swipe to each side)
  phoneProfile: 'sheet',
  // no switches for trying out designs in the menu (her page's layouts, the sheet's edge, the slow zoom): the club sees
  // the finished site; `true` brings them back
  phoneLayoutSwitch: false,
  // and one in the menu between the grey studio and the warm look (Matthew, 2026-12-24)
  skinSwitch: true,
  defaultScheme: 'dark',
  languages: ['de', 'en', 'fr', 'it'],
  // the main number on 6angels.ch ("Hauptnummer"); TODO(owner): the WhatsApp number behind the site's button
  contact: { template: 'central', phone: '+41765428733', whatsapp: '+41765428733' },
  // the imprint on 6angels.ch (Matthew, 2026-12-24)
  operator: { name: 'VUK Solutions GmbH', address: 'Seestrasse 179, 8712 Stäfa', email: 'info@6angels.ch' },
  sections: ALL_SECTIONS,
  directoryOrigin: 'https://fckco-directory.vercel.app',
  gallery: 'source',
  clubPage: 'angels',
  chrome: 'angels',
  // the women page: the flight first, the row one tap away (Matthew, 2026-12-30); 'grid' is there too
  womenViews: ['flight', 'row'],
  // her page with no page scroll (components/club-site/evening/her-stage-page.tsx): four pages around her; 'angels' is the
  // stage layout it replaced
  profilePage: 'evening',
  exampleProfiles: true,
  exampleNoticeOnce: true,
  // the first club to try it (Matthew, 2026-12-23); the others follow once he has seen it on his phone
  installPrompt: true,
};

// SITE_TWIN: the harmless twin (twin/README.md), which is this same site with other facts, words and pictures
const twin = twinFlavour();
export default twin ? { ...config, ...(twin === 'dating' ? DATING_FACTS : TWIN_FACTS) } : config;
