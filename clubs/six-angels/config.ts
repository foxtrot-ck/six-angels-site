// 6 Angels: private flats around Lake Zurich, in Aargau and in Zurich (6angels.ch). The pitch after rekki.com's look
// (themes/angels, components/club-site/angels). The club facts (clubs/six-angels/content/club.json) are from the
// public site and are not in git; the women shown are invented example profiles (the test club's placeholder plates
// under new names), never the club's own women, whose consent we do not have.
import { ALL_SECTIONS, type ClubSiteConfig } from '../../lib/club-site/config';

const config: ClubSiteConfig = {
  id: 'six-angels',
  name: '6 Angels',
  theme: 'angels',
  // her page on phones: 'sheet' (one sheet grows over her) or 'tabs' (her profile and Write a swipe to each side)
  phoneProfile: 'sheet',
  // a first visit on a phone is offered the site as an app on the home screen (a test, this club first)
  installPrompt: true,
  defaultScheme: 'dark',
  languages: ['de', 'en', 'fr', 'it'],
  // the main number on 6angels.ch ("Hauptnummer"); TODO(owner): the WhatsApp number behind the site's button
  contact: { template: 'central', phone: '+41765428733', whatsapp: '+41765428733' },
  sections: ALL_SECTIONS,
  directoryOrigin: 'https://fckco-directory.vercel.app',
  gallery: 'source',
  clubPage: 'angels',
  chrome: 'angels',
  // her page as an evening (components/club-site/evening): her figure pinned while the page passes; 'angels' is the
  // stage layout it replaced
  profilePage: 'evening',
  exampleProfiles: true,
  exampleNoticeOnce: true,
};

export default config;
