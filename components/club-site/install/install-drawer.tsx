'use client';

// The little drawer that offers a phone the site for its home screen (config `installPrompt`; the rules and why the two
// phones differ: lib/club-site/install.ts). It comes up by itself once per phone, a moment after the page is free:
// never over the entry screen, the flower shop, an open chat or another dialog. Put away, it stays away for 30 days.
// First the look on the home screen (the club's own, or one of three that say nothing: lib/club-site/looks.ts), then
// how to add it.
//
// ?install=1 on any address shows it again on a phone that has already put it away (for trying it out).
import { usePathname } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { INSTALLED, INSTALL_KEY, installDue, installPath, installPhone, type InstallPhone } from '@/lib/club-site/install';
import { LOOKS, LOOK_COOKIE, LOOK_MAX_AGE, LOOK_PARAM, lookIcon, makeLook, type LookId } from '@/lib/club-site/looks';
import { PIN_KEY, PIN_TRIES_KEY } from '@/lib/club-site/pin';
import { INSTALL_BOOT, INSTALL_EVENT, type InstallPromptEvent } from './install-boot';
import { isInstalledApp, whenPageIsFree } from './page-free';
import { installWords } from './words';
import s from './install.module.css';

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

/** the look is part of the page's <head>, which the phones read while it loads: choosing one loads the page again, and
 *  this tab then goes on with the second step */
const STEP_KEY = 'club-install-step';

function chooseLook(token: string | null) {
  document.cookie = `${LOOK_COOKIE}=${token ?? ''}; path=/; max-age=${token ? LOOK_MAX_AGE : 0}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
  try {
    sessionStorage.setItem(STEP_KEY, '1');
  } catch {
    /* no storage: the drawer starts over */
  }
  const url = new URL(location.href);
  if (!url.searchParams.has(LOOK_PARAM)) return location.reload();
  url.searchParams.delete(LOOK_PARAM);
  location.replace(url);
}

/** this tab has just loaded again with the chosen look (asked once) */
function takeStep(): boolean {
  try {
    const chosen = sessionStorage.getItem(STEP_KEY) === '1';
    sessionStorage.removeItem(STEP_KEY);
    return chosen;
  } catch {
    return false;
  }
}

/** `name` and `icon`: the club's own; `look`: the look this page was loaded with */
export function InstallDrawer({ name, icon, locale, look }: { name: string; icon: string; locale: string; look: LookId | null }) {
  const allowed = installPath(usePathname() ?? '/');
  const [phone, setPhone] = useState<InstallPhone | null>(null);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState<InstallPromptEvent | null>(null);
  const [step, setStep] = useState<'look' | 'add'>('look');
  const [picked, setPicked] = useState<LookId | null>(look);
  const w = installWords(locale);

  useEffect(() => {
    if (!allowed) return;
    const is = installPhone(navigator.userAgent, window.self !== window.top);
    const asked = new URLSearchParams(window.location.search).get('install') === '1';
    const chosen = takeStep();
    if (!is || isInstalledApp() || !(asked || chosen || installDue(read(), Date.now()))) return;
    const show = () => {
      setPhone(is);
      setOpen(true);
    };
    if (chosen) {
      const t = setTimeout(() => {
        setStep('add');
        show();
      }, 0);
      return () => clearTimeout(t);
    }
    return whenPageIsFree(show);
  }, [allowed]);

  useEffect(() => {
    const ready = () => {
      setQuestion(window.__clubInstall ?? null);
      // Android asks only while the app is not installed: it was removed since, so the drawer may come again
      if (window.__clubInstall && read() === INSTALLED) keep('0');
    };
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

  const next = () => {
    // a PIN from an earlier installation goes: on Android the app and the browser share their storage, and adding the
    // app again is the way out for someone who forgot it (lib/club-site/pin.ts)
    try {
      localStorage.removeItem(PIN_KEY);
      localStorage.removeItem(PIN_TRIES_KEY);
    } catch {
      /* no storage, no PIN */
    }
    if (picked === look) setStep('add');
    else chooseLook(picked && makeLook(picked, locale).token);
  };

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
  const shown = look ? { name: makeLook(look, locale).name, icon: lookIcon(look, 192) } : { name, icon };
  const choices = [{ id: null, name, icon }, ...LOOKS.map(id => ({ id, name: makeLook(id, locale).name, icon: lookIcon(id, 192) }))];
  const oneTap = phone === 'android' && question !== null;

  return (
    <Dialog.Root open={open && allowed} onOpenChange={next => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.veil} />
        <Dialog.Content className={s.drawer} data-install={phone} onOpenAutoFocus={e => { e.preventDefault(); (e.currentTarget as HTMLElement).focus({ preventScroll: true }); }}>
          {step === 'look' ? (
            <>
              <Dialog.Title className={s.title}>{w.title(name)}</Dialog.Title>
              <Dialog.Description className={s.lead}>{w.pick}</Dialog.Description>
              <div className={s.looks} role="radiogroup" aria-label={w.pick}>
                {choices.map(c => (
                  <label key={c.id ?? 'own'} className={s.look}>
                    <input type="radio" name="club-look" className={s.lookInput} checked={picked === c.id} onChange={() => setPicked(c.id)} />
                    {/* eslint-disable-next-line @next/next/no-img-element -- the icons as they will stand on the home screen */}
                    <img src={c.icon} alt="" width={60} height={60} className={s.lookIcon} />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>
              <div className={s.actions}>
                <button type="button" className={s.quiet} onClick={close}>{w.later}</button>
                <button type="button" className={s.main} onClick={next}>{w.next}</button>
              </div>
            </>
          ) : (
            <>
              <div className={s.head}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the app icon as it will stand on the home screen; the image optimizer is closed in club mode */}
                <img src={shown.icon} alt="" width={56} height={56} className={s.icon} />
                <div>
                  <Dialog.Title className={s.title}>{w.title(shown.name)}</Dialog.Title>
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
            </>
          )}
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
