'use client';

// The PIN of the installed app (rules and limits: lib/club-site/pin.ts). Only there: in a browser tab this draws
// nothing. The first time the app is open and free, a drawer offers to choose a PIN, once; later it is in the "more"
// corner. With a PIN the app starts covered (lock-boot.ts), is covered the moment it leaves the screen, and asks again
// when it was away for more than half a minute. The lock shows the home-screen icon and names nothing.
import { usePathname } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { installPath } from '@/lib/club-site/install';
import { NO_PIN, PIN_KEY, PIN_SEEN_KEY, PIN_TRIES_KEY, checkPin, hasPin, hashPin, pinWait, seenLately } from '@/lib/club-site/pin';
import drawer from '../install/install.module.css';
import { isInstalledApp, whenPageIsFree } from '../install/page-free';
import { LOCKED_CLASS, LOCK_BOOT, PIN_EVENT } from './lock-boot';
import { PinPad } from './pin-pad';
import { lockWords, type LockWords } from './words';
import s from './lock.module.css';

/** the lock tells the listeners below that the PIN was right */
const UNLOCKED = 'club-pin-unlocked';

/** in <body>, before the page */
export function AppLockBoot() {
  return <script dangerouslySetInnerHTML={{ __html: LOCK_BOOT }} />;
}

const get = (store: 'localStorage' | 'sessionStorage', key: string) => {
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
};
const put = (store: 'localStorage' | 'sessionStorage', key: string, value: string) => {
  try {
    window[store].setItem(key, value);
  } catch {
    /* no storage: no PIN can be kept */
  }
};
const cover = (on: boolean) => document.documentElement.classList.toggle(LOCKED_CLASS, on);
const readTries = (): { wrong: number; until: number } => {
  const [wrong, until] = (get('localStorage', PIN_TRIES_KEY) ?? '').split('.').map(Number);
  return { wrong: wrong || 0, until: until || 0 };
};

export function AppLock({ icon, name, locale }: { icon: string; name: string; locale: string }) {
  const w = lockWords(locale);
  const allowed = installPath(usePathname() ?? '/');
  const [locked, setLocked] = useState(false);
  const [setup, setSetup] = useState(false);

  // starting, leaving the screen and coming back
  useLayoutEffect(() => {
    if (!isInstalledApp()) return;
    let open = true;
    const arrive = () => {
      const ask = hasPin(get('localStorage', PIN_KEY)) && !(open && seenLately(get('sessionStorage', PIN_SEEN_KEY), Date.now()));
      open = !ask;
      cover(ask);
      setLocked(ask);
    };
    const leave = () => {
      if (!hasPin(get('localStorage', PIN_KEY))) return;
      if (open) put('sessionStorage', PIN_SEEN_KEY, String(Date.now()));
      cover(true);
    };
    const change = () => (document.visibilityState === 'hidden' ? leave() : arrive());
    const unlocked = () => (open = true);
    arrive();
    document.addEventListener('visibilitychange', change);
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', arrive);
    window.addEventListener(UNLOCKED, unlocked);
    return () => {
      document.removeEventListener('visibilitychange', change);
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', arrive);
      window.removeEventListener(UNLOCKED, unlocked);
    };
  }, []);

  // the offer, once; and whenever the "more" corner asks
  useEffect(() => {
    if (!isInstalledApp()) return;
    const ask = () => setSetup(true);
    window.addEventListener(PIN_EVENT, ask);
    const stop = allowed && get('localStorage', PIN_KEY) === null ? whenPageIsFree(ask) : undefined;
    return () => {
      window.removeEventListener(PIN_EVENT, ask);
      stop?.();
    };
  }, [allowed]);

  const unlock = useCallback(() => {
    put('sessionStorage', PIN_SEEN_KEY, String(Date.now()));
    window.dispatchEvent(new Event(UNLOCKED));
    cover(false);
    setLocked(false);
  }, []);

  return (
    <>
      <div className={s.lock} data-app-lock="">
        {/* eslint-disable-next-line @next/next/no-img-element -- the app's icon; the image optimizer is closed in club mode */}
        <img src={icon} alt="" width={72} height={72} className={s.icon} loading="lazy" />
        {locked && <Unlock words={w} onUnlock={unlock} />}
      </div>
      <PinSetup open={setup && !locked} onClose={() => setSetup(false)} words={w} icon={icon} name={name} />
    </>
  );
}

function Unlock({ words: w, onUnlock }: { words: LockWords; onUnlock: () => void }) {
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(0);
  // seconds left to wait after too many wrong tries
  const [left, setLeft] = useState(() => Math.ceil(Math.max(0, readTries().until - Date.now()) / 1000));

  const waiting = left > 0;
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => setLeft(Math.ceil(Math.max(0, readTries().until - Date.now()) / 1000)), 500);
    return () => clearInterval(t);
  }, [waiting]);

  const attempt = useCallback(
    async (pin: string) => {
      const stored = get('localStorage', PIN_KEY);
      if (!hasPin(stored)) return onUnlock();
      setBusy(true);
      const right = await checkPin(pin, stored).catch(() => false);
      setBusy(false);
      if (right) {
        put('localStorage', PIN_TRIES_KEY, '');
        return onUnlock();
      }
      const n = readTries().wrong + 1;
      const wait = pinWait(n);
      put('localStorage', PIN_TRIES_KEY, `${n}.${wait ? Date.now() + wait : 0}`);
      setWrong(n);
      setLeft(Math.ceil(wait / 1000));
    },
    [onUnlock],
  );

  return (
    <>
      <p className={s.title}>{w.enter}</p>
      <div key={wrong} className={wrong ? s.shake : undefined}>
        <PinPad label={w.enter} erase={w.erase} disabled={busy || waiting} onPin={attempt} note={waiting ? w.wait.replace('{s}', String(left)) : wrong ? w.wrong : ''} />
      </div>
      {wrong >= 3 && <p className={s.forgot}>{w.forgot}</p>}
    </>
  );
}

function PinSetup({ open, onClose, words: w, icon, name }: { open: boolean; onClose: () => void; words: LockWords; icon: string; name: string }) {
  const [first, setFirst] = useState<string | null>(null);
  const [differ, setDiffer] = useState(false);

  const close = useCallback(() => {
    // offered once: closing it any way means "not now"
    if (get('localStorage', PIN_KEY) === null) put('localStorage', PIN_KEY, NO_PIN);
    setFirst(null);
    setDiffer(false);
    onClose();
  }, [onClose]);

  const onPin = useCallback(
    async (pin: string) => {
      if (first === null) {
        setDiffer(false);
        setFirst(pin);
      } else if (first !== pin) {
        setDiffer(true);
        setFirst(null);
      } else {
        put('localStorage', PIN_KEY, await hashPin(pin));
        put('localStorage', PIN_TRIES_KEY, '');
        close();
      }
    },
    [first, close],
  );

  const off = () => {
    put('localStorage', PIN_KEY, NO_PIN);
    close();
  };
  const set = open && hasPin(get('localStorage', PIN_KEY));

  return (
    <Dialog.Root open={open} onOpenChange={next => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className={drawer.veil} />
        <Dialog.Content className={drawer.drawer} data-pin-setup="" onOpenAutoFocus={e => { e.preventDefault(); (e.currentTarget as HTMLElement).focus({ preventScroll: true }); }}>
          <div className={drawer.head}>
            {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
            <img src={icon} alt={name} width={56} height={56} className={drawer.icon} />
            <div>
              <Dialog.Title className={drawer.title}>{first === null ? w.choose : w.again}</Dialog.Title>
              <Dialog.Description className={drawer.lead}>{w.lead}</Dialog.Description>
            </div>
          </div>
          <PinPad key={first === null ? 'first' : 'again'} label={first === null ? w.choose : w.again} erase={w.erase} onPin={onPin} note={differ ? w.differ : ''} />
          <p className={s.forgot}>{w.forgot}</p>
          <div className={drawer.actions}>
            <button type="button" className={drawer.quiet} onClick={set ? off : close}>{set ? w.off : w.none}</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
