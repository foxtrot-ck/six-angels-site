// Every language's company copy, by locale: English from content/company*.ts (the source), the others from
// content/company/<lang>/. Server side only (the pages and the layout import it); the browser gets the nav and
// footer words alone (chromes()).
import { COMPANY, type CompanyChrome, type CompanyContent } from '@/content/company';
import { COMPANY_APP, type CompanyAppContent } from '@/content/company-app';
import { COMPANY_GUIDE_EN, type CompanyGuideCopy } from '@/content/company-guide';
import { OPEN, type OpenContent } from '@/content/company-open';
import { STRAIGHT_TALK, type StraightTalkContent } from '@/content/company-straight-talk';
import * as de from './de';
import * as es from './es';
import * as fr from './fr';
import * as it from './it';
import type { CompanyLocale } from './locales';
import * as ro from './ro';

export const COMPANIES: Record<CompanyLocale, CompanyContent> = { en: COMPANY, de: de.COMPANY, fr: fr.COMPANY, it: it.COMPANY, ro: ro.COMPANY, es: es.COMPANY };
export const APPS: Record<CompanyLocale, CompanyAppContent> = { en: COMPANY_APP, de: de.APP, fr: fr.APP, it: it.APP, ro: ro.APP, es: es.APP };
export const OPENS: Record<CompanyLocale, OpenContent> = { en: OPEN, de: de.OPEN, fr: fr.OPEN, it: it.OPEN, ro: ro.OPEN, es: es.OPEN };
export const GUIDES: Record<CompanyLocale, CompanyGuideCopy> = { en: COMPANY_GUIDE_EN, de: de.GUIDE, fr: fr.GUIDE, it: it.GUIDE, ro: ro.GUIDE, es: es.GUIDE };
export const TALKS: Record<CompanyLocale, StraightTalkContent> = {
  en: STRAIGHT_TALK,
  de: de.STRAIGHT_TALK,
  fr: fr.STRAIGHT_TALK,
  it: it.STRAIGHT_TALK,
  ro: ro.STRAIGHT_TALK,
  es: es.STRAIGHT_TALK,
};

/** the nav and footer words of every language, for the client frame */
export function chromes(): Record<CompanyLocale, CompanyChrome> {
  const pick = ({ wordmark, skipLink, scheme, nav, footer }: CompanyContent): CompanyChrome => ({ wordmark, skipLink, scheme, nav, footer });
  return Object.fromEntries(Object.entries(COMPANIES).map(([l, c]) => [l, pick(c)])) as Record<CompanyLocale, CompanyChrome>;
}
