'use client';
// 6 Angels' menu: the site has no footer, so what a footer holds is here, on every screen size, behind the three lines at
// the top right. On a phone (app-shell.tsx) it is the site's whole navigation, in four groups: the pages, the call, the
// settings (folded away: language, look and, while the club is choosing, the layout of her page; in the installed app also
// the PIN and the flower shop), and the fine print with the legal page. From 768px up
// (desk-bar.tsx), where the bar itself has the rest, only the look, the legal page, the number and the fine print. The
// fine print is the adults-only line, the pitch notice, the operator and the platform ("Powered by f-ck.co"). Escape, a
// tap outside, Back or a link closes it.
import { Flag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { reportMail, type ReportTo } from '@/lib/club-site/report';
import type { PhoneChoice } from '@/lib/club-site/phone-layout';
import { cn } from '@/lib/utils';
import { disguiseOn } from '../disguise/disguise';
import { FooterLanguage } from '../footer-language';
import { PinRow } from '../lock/pin-row';
import { LayoutSwitch, type LayoutLabels } from '../phone/layout-switch';
import { EdgeSwitch, type EdgeLabels } from '../phone/edge-switch';
import { ZoomSwitch, type ZoomLabels } from '../phone/zoom-switch';
import { ChatLink } from '../chat-link';
import { ContactLink } from '../contact-link';
import { useBackClose } from '../use-back-close';
import { ChevronIcon, MenuIcon, PhoneIcon, WriteIcon } from './app-icons';
import { SchemeSwitch, type SchemeLabels } from './scheme-switch';
import { LookSwitch, type LookLabels } from './skin-switch';
import a from './app.module.css';

const HER_PAGE = /^\/women\/[^/]+\/?$/;

export interface SiteMenuProps {
  locale: string;
  labels: { menu: string; language: string; scheme: SchemeLabels; /** where the pitch offers its looks: one choice in place of light or dark */ look?: LookLabels };
  links: { href: string; label: string }[];
  /** the club's central number, where it has one */
  phone: { href: string; /** the number itself; a demo has none */ text?: string } | null;
  /** "Report a profile", by mail to the club; opened on a woman's page it names that page */
  report?: ReportTo;
  /** the fine print: adults only, the pitch notice, the operator */
  notes: string[];
  poweredBy: string;
  /** its name and address, after `poweredBy` */
  platform: { name: string; href: string };
}

/** what the menu holds on a phone only */
export interface PhoneMenu {
  pages: { href: string; label: string }[];
  /** the chat with the club (../guest-chat.tsx); WhatsApp while it is off */
  write?: { href: string; label: string };
  /** "Call", before the club's number */
  call: string;
  languages: string[];
  /** the fold's title */
  settings: string;
  /** the pitch's switch between her page's phone layouts, and the one it opens in */
  layout?: { labels: LayoutLabels; start: PhoneChoice };
  /** the slow zoom on the women's pages, on or off, while the club chooses; without it the zoom is on */
  zoom?: ZoomLabels;
  /** the shape of the sheet's top edge, while the club chooses */
  edge?: EdgeLabels;
  /** the flower shop's name, where the disguise is on */
  flowers?: string;
}

export function SiteMenu({ locale, labels, links, phone, report, notes, poweredBy, platform, desk, className, dark, phoneMenu }: SiteMenuProps & {
  /** in the top bar (from 768px up): the panel hangs from the button */
  desk?: boolean;
  /** the button's own look */
  className: string;
  /** the button stands on a dark picture */
  dark?: boolean;
  phoneMenu?: PhoneMenu;
}) {
  const id = useId();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useBackClose(open, close);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => !panel.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <>
      <button ref={button} type="button" className={className} data-dark={dark ? '' : undefined} aria-label={labels.menu} aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
        <MenuIcon size={desk ? 20 : 24} on={open} />
      </button>
      <div ref={panel} id={id} className={a.morePanel} data-desk={desk || undefined} role="dialog" aria-label={labels.menu} hidden={!open}>
        {phoneMenu ? (
          <>
            <nav className={a.menuPages} aria-label={labels.menu}>
              {phoneMenu.pages.map(l => (
                <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined} onClick={close}>
                  {l.label}
                </Link>
              ))}
            </nav>
            {phone && (
              <ContactLink href={phone.href} className={a.menuCall} data-club-contact="">
                <PhoneIcon size={20} />
                {phoneMenu.call} {phone.text}
              </ContactLink>
            )}
            {phoneMenu.write && (
              <ChatLink href={phoneMenu.write.href} rel="noopener" className={cn(a.menuCall, a.menuWrite)} data-club-contact="" onClick={close}>
                <WriteIcon size={20} />
                {phoneMenu.write.label}
              </ChatLink>
            )}
            <details className={a.menuFold}>
              <summary>
                {phoneMenu.settings}
                <ChevronIcon size={16} />
              </summary>
              <div className={a.menuSet}>
                {phoneMenu.languages.length > 1 && (
                  <>
                    <p className={a.menuLabel}>{labels.language}</p>
                    <FooterLanguage languages={phoneMenu.languages} current={locale} label={labels.language} className={a.seg} activeClass={a.segOn} />
                  </>
                )}
                <p className={a.menuLabel}>{(labels.look ?? labels.scheme).label}</p>
                {labels.look ? <LookSwitch labels={labels.look} className={a.seg} activeClass={a.segOn} /> : <SchemeSwitch labels={labels.scheme} className={a.seg} activeClass={a.segOn} />}
                {phoneMenu.layout && (
                  <>
                    <p className={a.menuLabel}>{phoneMenu.layout.labels.label}</p>
                    <LayoutSwitch {...phoneMenu.layout} className={a.seg} activeClass={a.segOn} />
                  </>
                )}
                {phoneMenu.edge && (
                  <>
                    <p className={a.menuLabel}>{phoneMenu.edge.label}</p>
                    <EdgeSwitch labels={phoneMenu.edge} className={`${a.seg} ${a.segMany}`} activeClass={a.segOn} />
                  </>
                )}
                {phoneMenu.zoom && (
                  <>
                    <p className={a.menuLabel}>{phoneMenu.zoom.label}</p>
                    <ZoomSwitch labels={phoneMenu.zoom} className={a.seg} activeClass={a.segOn} />
                  </>
                )}
              </div>
            </details>
            <PinRow locale={locale} className={cn(a.moreLink, a.moreButton)} onOpen={close} />
            {phoneMenu.flowers && (
              <button
                type="button"
                className={cn(a.moreLink, a.moreButton)}
                onClick={() => {
                  close();
                  disguiseOn();
                }}
              >
                {phoneMenu.flowers}
                <ChevronIcon size={16} />
              </button>
            )}
          </>
        ) : (
          <>
            {labels.look && (
              <>
                <p className={a.menuLabel}>{labels.look.label}</p>
                <LookSwitch labels={labels.look} className={a.seg} activeClass={a.segOn} />
              </>
            )}
            {links.map(l => (
              <Link key={l.href} href={l.href} className={a.moreLink} onClick={close}>
                {l.label}
                <ChevronIcon size={16} />
              </Link>
            ))}
          </>
        )}
        {report && (
          <a href={reportMail(report.email, report.label, { path: HER_PAGE.test(path) ? path : undefined })} rel="nofollow" className={a.moreLink} onClick={close}>
            {report.label}
            <Flag size={16} aria-hidden />
          </a>
        )}
        <div className={a.menuFine}>
          {/* the club's own number: her stage hides it, as it hides the bar's call (her-stage.module.css) */}
          {phone?.text && !phoneMenu && (
            <a href={phone.href} className={a.menuNumber} data-club-contact="">
              {phone.text}
            </a>
          )}
          {phoneMenu &&
            links.map(l => (
              <Link key={l.href} href={l.href} className={a.menuLegal} onClick={close}>
                {l.label}
              </Link>
            ))}
          {notes.map(n => (
            <p key={n}>{n}</p>
          ))}
          {/* the platform the site runs on: every club site says so (lib/club-site/platform.ts) */}
          <p>
            {poweredBy}{' '}
            <a href={platform.href} rel="noopener">
              {platform.name}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
