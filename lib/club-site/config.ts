// The shape of a club site's config (clubs/<id>/config.ts, README "Club sites"). Pure data, no React and no Node
// APIs: next.config.ts (through themes/index.ts), proxy.ts and the tests all import it.

import type { PhoneLayout } from './phone-layout';
import type { WomenView } from './women-view';

/** a page language the club site's own strings exist in (lib/club-site/i18n.ts) */
export type ClubLanguage = 'en' | 'de' | 'fr' | 'it';

/**
 * How a visitor gets in touch. Only `central` is built: one club number, the message prefilled with her name and the
 * day. The other templates are typed so a config can be written for them; the pages treat them as "no contact yet".
 *   direct   her own channels, only those she chose to publish
 *   request  a form into the club's gateway inbox
 *   mixed    central, plus her own channels where she published them
 *   demo     nobody: every way to write or call opens the demo notice (message-button.tsx), and no number is on a page
 */
export type ClubContact =
  | { template: 'central'; /** E.164, "+41441234567" */ phone: string; /** E.164; when absent the second action calls */ whatsapp?: string }
  | { template: 'direct' }
  | { template: 'request' }
  | { template: 'demo' }
  | { template: 'mixed'; phone: string; whatsapp?: string };

/** the parts of the shared pages a club can switch off */
export interface ClubSections {
  /** "Roster for the week of …" and the week list on the club page */
  roster: boolean;
  /** the club's price table on /club and the short form on each profile */
  prices: boolean;
  /** venue photos on /club */
  venuePhotos: boolean;
  /** services on her page */
  services: boolean;
  /** boundaries on her page */
  boundaries: boolean;
}

export interface ClubSiteConfig {
  /** the folder name under clubs/ and the value of CLUB_SITE */
  id: string;
  name: string;
  /** a registered theme folder (themes/<name>, docs/THEMING.md) */
  theme: string;
  /**
   * her page on phones (lib/club-site/phone-layout.ts): one sheet that grows over her ("sheet", the default), or three
   * screens under a floating tab bar ("tabs"). The club's only say about her page: her looks and their order are hers.
   * Nothing changes from 900px up. Unknown or missing: sheet, with a build warning.
   */
  phoneProfile?: PhoneLayout;
  /** for the pitch: switches in the phone's menu for her page there: every layout (`phoneProfile` comes first), the shape
   *  of the sheet's edge and the slow zoom */
  phoneLayoutSwitch?: boolean;
  /** for the pitch: one choice in the menu between the site's looks, white, grey and dark (lib/club-site/skin.ts) */
  skinSwitch?: boolean;
  /** the colour scheme a first visit gets (the visitor's switch wins afterwards) */
  defaultScheme: 'light' | 'dark' | 'system';
  /** page languages, the first is the default (only the default is rendered for now) */
  languages: [ClubLanguage, ...ClubLanguage[]];
  contact: ClubContact;
  /** who runs the club, for /legal while the club's record has no imprint */
  operator?: { name: string; address: string; email: string };
  sections: ClubSections;
  /** the directory the Report and Help links go to (its /report and /help pages), e.g. "https://directory.example" */
  directoryOrigin: string;
  /**
   * which photos make a woman's gallery: her own photos ("source", the default), or the portraits generated from them
   * ("generated": a pitch shows those, labelled; a profile without any keeps her own). Base sheets are never shown.
   */
  gallery?: GallerySource;
  /**
   * how the girls page lists the women: the club's photo cards ("cards", the default, components/club-site/girl-card.tsx),
   * or the directory's list ("directory", components/club-site/club-girls-list.tsx): its filter chips ("In today", "All")
   * over its overlay cards, two across on phones. A stored setting "index" (the Becane index of figures, retired) reads
   * as "directory" (lib/club-site/settings-schema.ts).
   */
  girlsList?: 'cards' | 'directory';
  /**
   * the angels chrome's women page (lib/club-site/women-view.ts): the ways it shows the women, one behind the other
   * ("flight", the default), side by side ("row") or as photo cards ("grid"). The first is what a visitor gets; with more
   * than one, a small switch beside the filter changes between them
   */
  womenViews?: readonly [WomenView, ...WomenView[]];
  /**
   * how the club page opens: straight into its sections ("sections", the default), or as a story after
   * becaneparis.com ("story", components/club-site/club-story.tsx): a night at the club in chapters, told through the
   * venue photos with the facts woven in, or ("angels", components/club-site/angels/angels-club.tsx) after rekki.com's
   * page style (page hero, feature description, bullet pricing, FAQ), or as
   * her page is ("becane", components/club-site/becane/becane-club.tsx): the venue photos one at a time beside a
   * column organised as Becane's product page
   */
  clubPage?: 'sections' | 'story' | 'becane' | 'angels';
  /**
   * the header and footer: a bar across the top and a large inverted footer ("bar", the default), or small floating
   * white panels and one row of small capitals after becaneparis.com ("panels", components/club-site/panel-chrome.tsx),
   * or rekki.com's black header with the pill call to action and no footer, its contents in a menu ("angels", components/club-site/angels)
   */
  chrome?: 'bar' | 'panels' | 'angels';
  /**
   * her page: the directory's profile page ("directory", the default), or the same parts in the stage layout
   * ("stage", components/profile/stage-profile.tsx: her photos as stories with the profile in a pull-up sheet on a
   * phone, one large photo beside the profile from 1024px; app/club-site/girls/[slug]/page.tsx), inside the club's own
   * shell; "angels" is the stage layout with 6 Angels' houses and words. Stored settings "full" and "index" (the
   * Becane product pages, retired) read as "stage" (lib/club-site/settings-schema.ts).
   */
  profilePage?: 'directory' | 'stage' | 'angels' | 'evening';
  /**
   * this deployment is a private pitch preview, not the club's live site: the pitch frame strip and the
   * /for-the-house owner layer show, placeholder contacts never dial, and Report opens a demo modal that
   * sends nothing (club-sites shared fix pack, 2026-12-17). A pitch that shows invented women sets
   * `exampleProfiles` instead or as well; either flag puts the site in pitch mode (`isPitchSite`).
   */
  pitchMode?: boolean;
  /** the prices shown are examples for the preview, not the club's confirmed prices: every price surface
   *  carries the placeholder-price label in the page language until the club confirms its prices */
  placeholderPrices?: boolean;
  /**
   * where the /for-the-house walkthrough CTA goes: a monitored `mailto:` or `https:` address f-ck.co has
   * confirmed receives mail. Never the guest placeholder number; unset, the CTA is not rendered as a link.
   */
  ownerContact?: string;
  /** label every profile "Example profile" (a pitch that shows invented women in place of the club's own) */
  exampleProfiles?: boolean;
  /** with exampleProfiles: say once, in the footer (6 Angels: in the menu and on the legal page), that the profiles are invented and the pictures AI-generated,
   *  and leave the marks off every card, photo and profile page (owner, 2026-12-09: the marks get in the way of judging the design) */
  exampleNoticeOnce?: boolean;
  /** with exampleProfiles and no roster of the club's own: give the invented women invented days at their houses, so that
   *  every page has somebody in today (the site without its club, scripts/unbranded) */
  exampleRoster?: boolean;
  /** the folder of its content (club.json, profiles/), from the root; without it clubs/<id>/content */
  contentFolder?: string;
  /** no link to the guide in the navigation (it is f-ck.co's guide to the trade) */
  noGuide?: boolean;
  /** the id as the browser sees it (the name of its home-screen icon, public/icons/app-club-<id>-{180,192,512}.png, and the
   *  page's data-club-site); without it the id */
  publicId?: string;
  /** on a phone, offer once to put the site on the home screen (components/club-site/install) */
  installPrompt?: boolean;
}

export type GallerySource = 'source' | 'generated';

/** a pitch preview (explicitly, or one showing invented example profiles): pitch frame, demo-safe contacts, demo report */
export const isPitchSite = (config: ClubSiteConfig): boolean => Boolean(config.pitchMode || config.exampleProfiles);

/** show the placeholder-price label at every price surface: the club has not confirmed these prices as its own */
export const showPlaceholderPrices = (config: ClubSiteConfig): boolean => Boolean(config.placeholderPrices || config.exampleProfiles);

/** label pitch sample profiles "Example profile — pitch only" with the disclaimer on the list and each profile
 *  (fix pack §5): every profile of a pitchMode preview is a sample until the woman approves it, and so is an
 *  invented example profile — unless the club chose `exampleNoticeOnce`, which keeps the marks off its cards
 *  and pages and says it once in the footer instead (6 Angels, owner 2026-12-09) */
export const showExampleProfileLabels = (config: ClubSiteConfig): boolean =>
  Boolean(config.pitchMode || (config.exampleProfiles && !config.exampleNoticeOnce));

export const ALL_SECTIONS: ClubSections = { roster: true, prices: true, venuePhotos: true, services: true, boundaries: true };
