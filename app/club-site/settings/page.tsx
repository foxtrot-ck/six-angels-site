// /settings of a club deployment: the pitch settings (lib/club-site/settings.ts), what to show the owner, switched
// without a deploy and seen by every visitor on their next page load. Behind the site password like every page, and
// behind CLUB_SETTINGS_PASSWORD (lib/club-site/settings-access.ts). Not linked from anywhere; for us, in English.
import type { Metadata } from 'next';
import { clubOnly } from '@/lib/club-site/guard';
import { phoneLayout } from '@/lib/club-site/phone-layout';
import { effectiveConfig } from '@/lib/club-site/settings';
import { settingsAccess } from '@/lib/club-site/settings-access';
import { saveSettingsAction } from './actions';
import { UnlockForm } from './unlock-form';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Settings' };

const GROUPS: { key: 'home' | 'profilePage' | 'phoneProfile' | 'girlsList' | 'clubPage' | 'chrome' | 'gallery' | 'scheme'; title: string; note?: string; choices: { value: string; label: string; note?: string }[] }[] = [
  { key: 'home', title: 'Home', choices: [{ value: 'own', label: 'The club’s own home', note: 'The line-up, the zoom, the statement' }, { value: 'placeholder', label: 'Plain home', note: 'Who is in today and two buttons' }] },
  {
    key: 'profilePage',
    title: 'Her page',
    choices: [
      { value: 'stage', label: 'Photos first', note: 'Her photos fill a phone, her profile pulls up over them' },
      { value: 'directory', label: 'Directory page', note: 'The full directory profile, every section' },
    ],
  },
  {
    key: 'phoneProfile',
    title: 'Her page on phones',
    note: 'Below 900px only. Desktop is the same either way.',
    choices: [
      { value: 'sheet', label: 'Sheet', note: 'She fills the screen; one sheet rests low and grows over her' },
      { value: 'tabs', label: 'Tabs', note: 'She stands in the middle; her profile is a swipe to one side, Write a swipe to the other' },
    ],
  },
  { key: 'girlsList', title: 'The girls', choices: [{ value: 'directory', label: 'Directory list', note: 'In today and All, over large photo cards' }, { value: 'cards', label: 'Photo cards' }] },
  { key: 'clubPage', title: 'The club', choices: [{ value: 'becane', label: 'One photo at a time', note: 'Like her page: the rooms move on, the facts in a column' }, { value: 'story', label: 'Story', note: 'Full-bleed photos under the facts' }, { value: 'sections', label: 'Sections only' }] },
  { key: 'chrome', title: 'Header and footer', choices: [{ value: 'panels', label: 'Floating panels' }, { value: 'bar', label: 'Bar across the top' }] },
  { key: 'gallery', title: 'Photos', choices: [{ value: 'generated', label: 'Generated portraits', note: 'Labelled “AI-generated”' }, { value: 'source', label: 'Her own photos' }] },
  { key: 'scheme', title: 'Light and dark', choices: [{ value: 'light', label: 'Light only', note: 'Ignores the visitor’s dark mode, hides the switch' }, { value: 'any', label: 'Light and dark' }] },
];

const SECTIONS = [
  { key: 'roster', label: 'Roster (in today, her week)' },
  { key: 'prices', label: 'Prices' },
  { key: 'venuePhotos', label: 'Venue photos' },
  { key: 'services', label: 'Services' },
  { key: 'boundaries', label: 'Boundaries' },
] as const;

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  clubOnly();
  const access = await settingsAccess();
  if (access === 'closed') {
    return (
      <main className="page-width max-w-xl pt-16">
        <h1 className="font-display text-display">Settings</h1>
        <p className="mt-6 text-ui text-muted-foreground">Not set up: set CLUB_SETTINGS_PASSWORD (and CLUB_SITE_SECRET) on this deployment.</p>
      </main>
    );
  }
  if (access === 'locked') {
    return (
      <main className="page-width max-w-sm pt-16">
        <h1 className="font-display text-display">Settings</h1>
        <UnlockForm />
      </main>
    );
  }
  const config = await effectiveConfig();
  const current: Record<string, string> = {
    home: config.pitch.home,
    profilePage: config.profilePage ?? 'directory',
    phoneProfile: phoneLayout(config.phoneProfile),
    girlsList: config.girlsList ?? 'cards',
    clubPage: config.clubPage ?? 'sections',
    chrome: config.chrome ?? 'bar',
    gallery: config.gallery ?? 'source',
    scheme: config.pitch.scheme,
  };
  const saved = (await searchParams).saved === '1';
  return (
    <main className="page-width max-w-3xl pt-10 pb-16 md:pt-16">
      <p className="label text-muted-foreground">{config.name} · pitch</p>
      <h1 className="mt-2 font-display text-display">Settings</h1>
      <p className="mt-4 max-w-xl text-ui text-muted-foreground">What the owner sees. A change shows for everyone on their next page load; nothing is deployed. Leave this page out of every link.</p>
      {saved && (
        <p role="status" className="mt-6 inline-flex items-center gap-2 rounded-sm bg-card px-3 py-2 label">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          Saved
        </p>
      )}
      <form action={saveSettingsAction} className="mt-10 grid gap-8">
        {GROUPS.map(g => (
          <fieldset key={g.key} className="grid gap-3 border-t border-rule pt-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
            <legend className="float-left label">{g.title}</legend>
            <div className="grid gap-2">
              {g.choices.map(c => (
                <label key={c.value} className="flex cursor-pointer items-start gap-3 rounded-sm bg-card px-3 py-2.5 has-[:checked]:outline has-[:checked]:outline-1 has-[:checked]:outline-foreground">
                  <input type="radio" name={g.key} value={c.value} defaultChecked={current[g.key] === c.value} className="mt-1 accent-[var(--foreground)]" />
                  <span>
                    <span className="block text-ui font-medium">{c.label}</span>
                    {c.note && <span className="block text-small text-muted-foreground">{c.note}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset className="grid gap-3 border-t border-rule pt-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
          <legend className="float-left label">Sections</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map(x => (
              <label key={x.key} className="flex cursor-pointer items-center gap-3 rounded-sm bg-card px-3 py-2.5 text-ui">
                <input type="checkbox" name={x.key} defaultChecked={config.sections[x.key]} className="accent-[var(--foreground)]" />
                {x.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="grid gap-3 border-t border-rule pt-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
          <legend className="float-left label">Flower shop</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-sm bg-card px-3 py-2.5">
            <input type="checkbox" name="disguise" defaultChecked={config.pitch.disguise} className="mt-1 accent-[var(--foreground)]" />
            <span>
              <span className="block text-ui font-medium">The flower-shop button</span>
              <span className="block text-small text-muted-foreground">A small flower in the header (or Escape twice) turns the screen into a tropical flower shop at once. Tap the shop’s name three times to come back.</span>
            </span>
          </label>
        </fieldset>
        <fieldset className="grid gap-3 border-t border-rule pt-5 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-8">
          <legend className="float-left label">Intro</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-sm bg-card px-3 py-2.5">
            <input type="checkbox" name="intro" defaultChecked={config.pitch.intro} className="mt-1 accent-[var(--foreground)]" />
            <span>
              <span className="block text-ui font-medium">The intro lines on the home</span>
              <span className="block text-small text-muted-foreground">Once per browser session, before the home: the club’s lines one at a time in wide capitals on the plain ground, about nine seconds; any click, key or scroll skips them. Off, a new visitor sees only the age question and the language choice, which always show until answered (remembered 30 days).</span>
            </span>
          </label>
        </fieldset>
        <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-rule bg-background/95 px-4 py-4 backdrop-blur-sm">
          <button type="submit" className="h-11 rounded-sm bg-primary px-6 label text-primary-foreground hover:opacity-90">
            Save
          </button>
        </div>
      </form>
    </main>
  );
}
