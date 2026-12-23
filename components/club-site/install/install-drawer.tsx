'use client';

// The little drawer that offers a phone the site for its home screen (config `installPrompt`; the rules and why the two
// phones differ: lib/club-site/install.ts). It comes up by itself once per phone, a moment after the page is free:
// never over the entry screen, the flower shop, an open chat or another dialog. Put away, it stays away for 30 days.
//
// ?install=1 on any address shows it again on a phone that has already put it away (for trying it out).
import { usePathname } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { INSTALLED, INSTALL_KEY, installDue, installPath, installPhone, type InstallPhone } from '@/lib/club-site/install';
import { DISGUISE_KEY, INTRO_WAIT_CLASS } from '../intro/intro-boot';
import { INSTALL_BOOT, INSTALL_EVENT, type InstallPromptEvent } from './install-boot';
import { installWords } from './words';
import s from './install.module.css';

/** the page has to be free this long before the drawer comes up */
const FREE_MS = 1200;
const LOOK_MS = 300;

/** in <body>, before the page */
export function InstallBoot() {
  return <script dangerouslySetInnerHTML={{ __html: INSTALL_BOOT }} />;
}

const read = () => {
  try {
    return localStorage.getItem(INSTALL_KEY);
  } catch {
    return null;
  }
};
const keep = (value: string) => {
  try {
    localStorage.setItem(INSTALL_KEY, value);
  } catch {
    /* private mode: it may ask again on the next visit */
  }
};

const isInstalledApp = () => window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true;

/** nothing else has the screen */
function pageIsFree(): boolean {
  if (document.visibilityState !== 'visible') return false;
  const root = document.documentElement.classList;
  if (root.contains(INTRO_WAIT_CLASS) || root.contains('disguised')) return false;
  if (document.querySelector('[data-club-intro]')) return false;
  try {
    if (sessionStorage.getItem(DISGUISE_KEY) === '1') return false;
  } catch {
    /* no storage: no flowers either */
  }
  const chat = document.querySelector('[data-guest-chat]');
  const dialogs = [...document.querySelectorAll('[role="dialog"]'), ...(chat?.shadowRoot?.querySelectorAll('[role="dialog"]') ?? [])];
  return !dialogs.some(d => d.checkVisibility?.() ?? !d.hasAttribute('hidden'));
}

export function InstallDrawer({ name, icon, locale }: { name: string; icon: string; locale: string }) {
  const allowed = installPath(usePathname() ?? '/');
  const [phone, setPhone] = useState<InstallPhone | null>(null);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState<InstallPromptEvent | null>(null);
  const w = installWords(locale);

  useEffect(() => {
    if (!allowed) return;
    const is = installPhone(navigator.userAgent);
    const asked = new URLSearchParams(window.location.search).get('install') === '1';
    if (!is || isInstalledApp() || !(asked || installDue(read(), Date.now()))) return;
    let free = 0;
    const look = setInterval(() => {
      free = pageIsFree() ? free + LOOK_MS : 0;
      if (free < FREE_MS) return;
      clearInterval(look);
      setPhone(is);
      setOpen(true);
    }, LOOK_MS);
    return () => clearInterval(look);
  }, [allowed]);

  useEffect(() => {
    const ready = () => setQuestion(window.__clubInstall ?? null);
    const installed = () => {
      keep(INSTALLED);
      setOpen(false);
    };
    ready();
    window.addEventListener(INSTALL_EVENT, ready);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener(INSTALL_EVENT, ready);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  const close = useCallback(() => {
    if (read() !== INSTALLED) keep(String(Date.now()));
    setOpen(false);
  }, []);

  const install = async () => {
    if (!question) return;
    // the browser's question can be asked once
    window.__clubInstall = null;
    setQuestion(null);
    try {
      await question.prompt();
      await question.userChoice;
    } catch {
      /* already asked: the drawer closes all the same */
    }
    close();
  };

  if (!phone) return null;
  const oneTap = phone === 'android' && question !== null;

  return (
    <Dialog.Root open={open && allowed} onOpenChange={next => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.veil} />
        <Dialog.Content className={s.drawer} data-install={phone} onOpenAutoFocus={e => { e.preventDefault(); (e.currentTarget as HTMLElement).focus({ preventScroll: true }); }}>
          <div className={s.head}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the app icon as it will stand on the home screen; the image optimizer is closed in club mode */}
            <img src={icon} alt="" width={56} height={56} className={s.icon} />
            <div>
              <Dialog.Title className={s.title}>{w.title(name)}</Dialog.Title>
              <Dialog.Description className={s.lead}>{w.lead}</Dialog.Description>
            </div>
          </div>
          {phone === 'iphone' && (
            <ol className={s.steps}>
              <Step icon={<ShareGlyph />} text={w.iphone.share} hint={w.iphone.shareHint} />
              <Step icon={<AddGlyph />} text={w.iphone.add} />
              <Step icon={<TickGlyph />} text={w.iphone.confirm} hint={w.iphone.confirmHint} />
            </ol>
          )}
          {phone === 'android' && !oneTap && (
            <ol className={s.steps}>
              <Step icon={<MenuGlyph />} text={w.android.menu} />
              <Step icon={<AddGlyph />} text={w.android.add} />
            </ol>
          )}
          <div className={s.actions}>
            {oneTap ? (
              <>
                <button type="button" className={s.quiet} onClick={close}>{w.later}</button>
                <button type="button" className={s.main} onClick={install}>{w.install}</button>
              </>
            ) : (
              <button type="button" className={s.quiet} onClick={close}>{w.done}</button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Step({ icon, text, hint }: { icon: ReactNode; text: string; hint?: string }) {
  return (
    <li className={s.step}>
      <span className={s.glyph} aria-hidden>{icon}</span>
      <span>
        {text}
        {hint && <small className={s.hint}>{hint}</small>}
      </span>
    </li>
  );
}

const glyph = { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
/** the phones' own signs: a box with an arrow out of it, a square with a plus, three dots */
const ShareGlyph = () => <svg {...glyph}><path d="M8.5 9.5H6.5a1.5 1.5 0 0 0-1.5 1.5v8a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5h-2M12 14.5V3.5M8.7 6.6 12 3.3l3.3 3.3" /></svg>;
const AddGlyph = () => <svg {...glyph}><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.5v7M8.5 12h7" /></svg>;
const TickGlyph = () => <svg {...glyph}><path d="m5.5 12.5 4.3 4.3 8.7-9.3" /></svg>;
const MenuGlyph = () => <svg {...glyph} strokeWidth={2.6}><path d="M12 5.5v.01M12 12v.01M12 18.5v.01" /></svg>;
