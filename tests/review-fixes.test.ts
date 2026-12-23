// The findings of the directory's whole-code review, as far as this site carries the same code.
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { houseAssignment, houseOfTown } from '@/clubs/six-angels/houses';
import { currentSection, nextSlide, opensDrag, rowEdges, scrollToShow, sentFrom } from '@/components/profile/motion';
import { closesSheet } from '@/components/ui/control-moves';
import { takeTry } from '@/lib/auth/tries';
import { mediaShown, visibilityPolicy, type VisibilityPolicy } from '@/lib/club-site/admin/visibility';
import { isExampleProfile } from '@/lib/club-site/content';
import { ProfileFile } from '@/lib/club-site/content-schema';
import { feesOf } from '@/lib/club-site/fees';
import { sizedMedia, sizedMemo } from '@/lib/club-site/media';
import { assignClubSlugs, toClubProfile } from '@/lib/club-site/profile-adapter';
import { DEFAULT_GUIDE as guide } from '@/lib/guide/data';
import { guideFacts, guideSources, sourceKey } from '@/lib/guide/types';
import sharp from 'sharp';

const read = (path: string) => readFileSync(path, 'utf8');

describe('the house a woman receives at', () => {
  it('goes by the whole name of the town', () => {
    expect(houseOfTown('Wil')).toBeUndefined();
    expect(houseOfTown('Wohlenschwil')).toBeUndefined();
    expect(houseOfTown('Zugersee')).toBeUndefined();
    expect(houseOfTown(' stäfa ')?.id).toBe('staefa');
    expect(houseOfTown('Wilen')?.id).toBe('wilen');
    expect(houseOfTown('Wohlen')?.id).toBe('wohlen-ag');
    expect(houseOfTown('Zürich')?.id).toBe('zuerich-seebach');
    expect(houseOfTown('Wädenswil')?.id).toBe('waedenswil');
  });
  it('leaves a woman of another town without a house', () => {
    const profile = { profileId: 'p', slug: 'p', view: { location: { city: 'Wil' } } };
    expect(houseAssignment([{ profile: profile as never }], false).size).toBe(0);
  });
});

describe('the password tries', () => {
  it('counts a guess before it is checked, so that parallel guesses all count', () => {
    const tries = new Map<string, number[]>();
    const allowed = Array.from({ length: 30 }, () => takeTry(tries, 'a', 1_000, 500, 10));
    expect(allowed.filter(Boolean)).toHaveLength(10);
    expect(takeTry(tries, 'b', 2_000, 500, 10)).toBe(true);
    expect([...tries.keys()]).toEqual(['b']);
    // only the addresses that ran out are looked at, not all of them each time
    for (let i = 0; i < 50; i++) takeTry(tries, `k${i}`, 2_100, 500, 10);
    const looks = vi.spyOn(tries, 'set');
    takeTry(tries, 'k0', 2_200, 500, 10);
    expect(looks).toHaveBeenCalledTimes(1);
    expect(takeTry(tries, 'c', 2_550, 500, 10)).toBe(true);
    expect(tries.has('b')).toBe(false);
    expect(tries.has('k1')).toBe(true);
  });
});

describe('the house fees', () => {
  const entry = { key: 'entry', label: { label: 'Entry' }, price: 'CHF 80' };
  const drink = { key: 'drink', label: { label: 'First drink' }, price: 'CHF 20' };
  it('stay when each worker sets her own prices', () => {
    expect(feesOf({ setByEachWorker: true, guestFees: [entry] } as never, true).entry?.price).toBe('CHF 80');
    expect(feesOf({ guestFees: [entry] } as never, false).entry).toBeUndefined();
  });
  it('never calls another fee the entry', () => {
    const f = feesOf({ guestFees: [drink] } as never, true);
    expect(f.entry).toBeUndefined();
    expect(f.others).toEqual([drink]);
    expect(f.text).toBe('First drink CHF 20');
  });
});

describe('the shared controls', () => {
  it('closes a sheet for a real pull only', () => {
    expect(closesSheet(4, 2)).toBe(false);
    expect(closesSheet(60, 50)).toBe(true);
    expect(closesSheet(130, 2_000)).toBe(true);
    expect(closesSheet(60, 1_000)).toBe(false);
  });
});

describe('an example profile without a consent', () => {
  const config = (id: string) => ({ id, exampleProfiles: true }) as never;
  const is = (club: string, profile_id: string, realm: string) => isExampleProfile(config(club), { profile_id }, { FCKCO_REALM: realm });
  it('is one this site has an invented woman for', () => {
    expect(is('six-angels', 'six-angels-example-1', 'live')).toBe(true);
    expect(is('six-angels', 'six-angels-example-9999', 'live')).toBe(false);
  });
  it("never lets another club's record through in the live realm", () => {
    expect(is('test-club', 'test-club-example-1', 'live')).toBe(false);
    expect(is('test-club', 'test-club-example-1', 'sandbox')).toBe(true);
  });
});

describe("the club site's library", () => {
  const policy: VisibilityPolicy = { pendingVisible: true, unsignedVisible: true, privatePreview: true, consentVersion: 'v' };
  it('never shows a rejected figure, also when the picture it was made from is approved', () => {
    const src = { id: 'p', generated: true, review: { state: 'approved' } };
    const figure = { id: 'f', generated: true, from: 'p' };
    expect(mediaShown(figure, [src, figure], {}, policy)).toBe(true);
    const rejected = { ...figure, review: { state: 'rejected' } };
    expect(mediaShown(rejected, [src, rejected], {}, policy)).toBe(false);
  });
  it('switches a flag off with "false" and "0" too', () => {
    for (const v of ['off', 'false', '0', 'no', 'OFF']) expect(visibilityPolicy('v', { CLUB_REVIEW_PENDING_VISIBLE: v }).pendingVisible, v).toBe(false);
    for (const v of ['on', 'true', '1', undefined]) expect(visibilityPolicy('v', { CLUB_REVIEW_PENDING_VISIBLE: v }).pendingVisible, v).toBe(true);
  });
  it('gives every woman an address of her own', () => {
    for (const names of [['Mia', 'Mia', 'Mia 2'], ['Mia 2', 'Mia', 'Mia']]) expect(new Set(assignClubSlugs(names)).size, names.join()).toBe(3);
    expect(assignClubSlugs(['Mia', 'Mia', 'Mia'])).toEqual(['mia', 'mia-2', 'mia-3']);
  });
  it("says the AI disclosure in the page's language", () => {
    const file = ProfileFile.parse({
      schema_version: '1.0', status: 'draft', profile_id: 'test-club-one', person: { stage_name: 'Mia' }, consent: { adult: true }, disclosure: { ai_generated_media: true, label_text: 'AI-generated image' },
      copy: { language: 'de', headline: 'x', bio: 'y' }, media: [{ id: 'a', role: 'source', file: 'a.jpg', sha256: 'a'.repeat(64), width: 10, height: 12, generated: true }],
    });
    expect(toClubProfile(file, 'mia', 'en')!.disclosure).toBe('AI-generated image');
    expect(toClubProfile(file, 'mia', 'de')!.disclosure).toMatch(/^KI/);
  });
  it('counts a picture made twice at the same moment once', async () => {
    const bytes = new Uint8Array(await sharp({ create: { width: 2000, height: 10, channels: 3, background: '#888' } }).png().toBuffer());
    await Promise.all([1, 2, 3].map(() => sizedMedia('p/x/y.png', { bytes, contentType: 'image/png' }, 1024)));
    expect(sizedMemo().counted).toBe(sizedMemo().held);
  });
});

/** a browser's window as far as the two stores use it: its storage and its storage events */
function fakeWindow() {
  const data = new Map<string, string>();
  type Told = { key: string | null; oldValue: string | null; newValue: string | null };
  const on = new Set<(e: Told) => void>();
  const win = {
    localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) },
    addEventListener: (_: string, f: (e: Told) => void) => void on.add(f),
    removeEventListener: (_: string, f: (e: Told) => void) => void on.delete(f),
  };
  const tell = (key: string | null, oldValue: string | null = null) => [...on].forEach(f => f({ key, oldValue, newValue: key === null ? null : (data.get(key) ?? null) }));
  /** another tab saves: this one is told what was there and what is there now */
  const otherTab = (key: string, value: string) => {
    const before = data.get(key) ?? null;
    data.set(key, value);
    tell(key, before);
  };
  return { win, data, tell, otherTab };
}

describe('saved profiles, in two tabs', () => {
  const KEY = 'directory:saved';
  let w: ReturnType<typeof fakeWindow>;
  let store: typeof import('@/lib/ui/saved-store');
  beforeEach(async () => {
    vi.resetModules();
    w = fakeWindow();
    vi.stubGlobal('window', w.win);
    store = await import('@/lib/ui/saved-store');
  });

  it('reads again when a heart comes back after another tab saved', () => {
    const off = store.subscribeSaved(() => {});
    store.toggleSaved('a');
    off();
    w.data.set(KEY, '["a","b"]');
    store.subscribeSaved(() => {});
    expect(store.savedNow()).toEqual(['a', 'b']);
  });
  it('keeps what another tab saved when it adds to the list', () => {
    store.subscribeSaved(() => {});
    store.toggleSaved('a');
    w.data.set(KEY, '["a","b"]');
    store.toggleSaved('c');
    expect(JSON.parse(w.data.get(KEY)!)).toEqual(['a', 'b', 'c']);
  });
  it('sees the storage being cleared', () => {
    store.subscribeSaved(() => {});
    store.toggleSaved('a');
    w.data.clear();
    w.tell(null);
    expect(store.savedNow()).toEqual([]);
  });
  it('holds the choice for the page when storage is blocked', () => {
    w.win.localStorage.setItem = () => { throw new Error('blocked'); };
    store.subscribeSaved(() => {})();
    store.toggleSaved('a');
    store.toggleSaved('b');
    store.subscribeSaved(() => {});
    expect(store.savedNow()).toEqual(['a', 'b']);
  });
  it('takes in what another tab saves while its own saves fail, and keeps both once they work', () => {
    const { setItem } = w.win.localStorage;
    store.subscribeSaved(() => {});
    w.win.localStorage.setItem = () => { throw new Error('full'); };
    store.toggleSaved('a');
    w.data.set(KEY, '["b"]');
    w.tell(KEY);
    expect(store.savedNow()).toEqual(['b', 'a']);
    w.win.localStorage.setItem = setItem;
    store.toggleSaved('c');
    expect(JSON.parse(w.data.get(KEY)!)).toEqual(['b', 'a', 'c']);
  });
  it('lets a later choice in another tab win over one that could not be saved', () => {
    const { setItem } = w.win.localStorage;
    store.subscribeSaved(() => {});
    w.win.localStorage.setItem = () => { throw new Error('full'); };
    store.toggleSaved('a');
    store.toggleSaved('b');
    w.otherTab(KEY, '["a"]');
    w.otherTab(KEY, '[]');
    expect(store.savedNow()).toEqual(['b']);
    w.win.localStorage.setItem = setItem;
    store.toggleSaved('c');
    expect(JSON.parse(w.data.get(KEY)!)).toEqual(['b', 'c']);
  });
  it('keeps the order in which they were saved, also of one taken back and saved again', () => {
    store.subscribeSaved(() => {});
    w.win.localStorage.setItem = () => { throw new Error('full'); };
    for (const slug of ['a', 'b', 'a', 'a']) store.toggleSaved(slug);
    expect(store.savedNow()).toEqual(['b', 'a']);
    w.otherTab(KEY, '["z"]');
    expect(store.savedNow()).toEqual(['z', 'b', 'a']);
  });
  it('drops the choices that could not be saved when the storage is cleared', () => {
    store.subscribeSaved(() => {});
    w.win.localStorage.setItem = () => { throw new Error('full'); };
    store.toggleSaved('a');
    w.tell(null);
    expect(store.savedNow()).toEqual([]);
  });
});

describe("the guide's answers, in two tabs", () => {
  const KEY = 'fckco-guide:v1';
  it('takes in the answers of another tab while its own saves fail, and keeps both once they work', async () => {
    vi.resetModules();
    const w = fakeWindow();
    vi.stubGlobal('window', w.win);
    const store = await import('@/components/company/guide/store');
    const { setItem } = w.win.localStorage;
    store.subscribeGuide(() => {});
    w.win.localStorage.setItem = () => { throw new Error('full'); };
    store.pick('q1', 'a');
    w.data.set(KEY, JSON.stringify({ picks: { q2: 'b' }, country: 'de' }));
    w.tell(KEY);
    expect(store.guideNow()).toEqual({ picks: { q1: 'a', q2: 'b' }, country: 'de' });
    w.win.localStorage.setItem = setItem;
    store.pick('q3', 'c');
    expect(JSON.parse(w.data.get(KEY)!).picks).toEqual({ q1: 'a', q2: 'b', q3: 'c' });
  });
  it('lets a later answer in another tab win over one that could not be saved', async () => {
    vi.resetModules();
    const w = fakeWindow();
    vi.stubGlobal('window', w.win);
    const store = await import('@/components/company/guide/store');
    store.subscribeGuide(() => {});
    w.win.localStorage.setItem = () => { throw new Error('full'); };
    w.otherTab(KEY, JSON.stringify({ picks: { q1: 'a', q2: 'a', q3: 'a' }, country: 'de' }));
    store.clearPicks();
    store.pick('q4', 'x');
    store.pick('q4', 'y');
    store.setCountry('at');
    expect(store.guideNow()).toEqual({ picks: { q4: 'y' }, country: 'at' });
    // the other tab answers one question again: that answer counts, the rest stays as chosen here
    w.otherTab(KEY, JSON.stringify({ picks: { q1: 'b', q2: 'a', q3: 'a' }, country: 'de' }));
    expect(store.guideNow()).toEqual({ picks: { q1: 'b', q4: 'y' }, country: 'at' });
    w.otherTab(KEY, JSON.stringify({ picks: { q1: 'b', q2: 'a', q3: 'a' }, country: 'ch' }));
    expect(store.guideNow().country).toBe('ch');
    w.data.clear();
    w.tell(null);
    expect(store.guideNow()).toEqual({ picks: {}, country: 'ch' });
  });
  it('keeps the answers of the other tab, and shows them', async () => {
    vi.resetModules();
    const w = fakeWindow();
    vi.stubGlobal('window', w.win);
    const store = await import('@/components/company/guide/store');
    const heard = vi.fn();
    store.subscribeGuide(heard);
    store.pick('q1', 'a');
    w.data.set(KEY, JSON.stringify({ picks: { q1: 'a', q2: 'b' }, country: 'de' }));
    store.pick('q3', 'c');
    expect(JSON.parse(w.data.get(KEY)!)).toEqual({ picks: { q1: 'a', q2: 'b', q3: 'c' }, country: 'de' });
    heard.mockClear();
    w.data.set(KEY, JSON.stringify({ picks: {}, country: 'at' }));
    w.tell(KEY);
    expect(heard).toHaveBeenCalled();
    expect(store.guideNow()).toEqual({ picks: {}, country: 'at' });
  });
});

describe('the pull-up sheet', () => {
  it('takes one finger at a time', () => {
    expect(opensDrag({ id: -1, moved: false }, true)).toBe(true);
    expect(opensDrag({ id: 4, moved: true }, true)).toBe(false);
    expect(opensDrag({ id: 4, moved: false }, false)).toBe(false);
    // a press whose release never arrived does not lock the sheet
    expect(opensDrag({ id: 1, moved: false }, true)).toBe(true);
  });
});

describe('rows and slides', () => {
  it('knows a row that does not overflow has nowhere to go', () => {
    expect(rowEdges({ scrollLeft: 0, clientWidth: 800, scrollWidth: 800 })).toEqual({ start: true, end: true });
    expect(rowEdges({ scrollLeft: 0, clientWidth: 800, scrollWidth: 1600 })).toEqual({ start: true, end: false });
  });
  it('counts quick clicks from where the row is going', () => {
    expect(nextSlide(null, 0, 1, 5)).toBe(1);
    expect(nextSlide(1, 0, 1, 5)).toBe(2);
    expect(nextSlide(4, 3, 1, 5)).toBe(4);
    expect(nextSlide(null, 0, -1, 5)).toBe(0);
  });
  it('moves the section bar only as far as the link needs', () => {
    const box = { left: 0, right: 300 };
    expect(scrollToShow(box, { left: 10, right: 90 })).toBe(0);
    expect(scrollToShow(box, { left: 280, right: 360 })).toBe(60);
    expect(scrollToShow(box, { left: -40, right: 30 })).toBe(-40);
  });
  it('tells this site from one whose name starts the same', () => {
    expect(sentFrom('https://f-ck.co/clubs', 'https://f-ck.co')).toBe(true);
    expect(sentFrom('https://f-ck.co.example.org/', 'https://f-ck.co')).toBe(false);
    expect(sentFrom('', 'https://f-ck.co')).toBe(false);
  });
});

it('marks the section past the line, and the last one at the end of the page', () => {
  const tops = [{ id: 'a', top: -300 }, { id: 'b', top: 100 }, { id: 'c', top: 400 }];
  expect(currentSection(tops, 140, false)).toBe('b');
  expect(currentSection(tops, 140, true)).toBe('c');
  expect(currentSection([{ id: 'a', top: 300 }], 140, false)).toBe('a');
  expect(currentSection([], 140, true)).toBeUndefined();
});

it('lists the sources in the order of first use, a second source right after its first', () => {
  const src = (name: string) => ({ name, url: 'https://test.example/', date: null, checked: null });
  const g = structuredClone(guide);
  g.quiz.cards = [{ ...g.quiz.cards[0]!, source: src('Test one'), more: [src('Test two')] }];
  expect(guideSources(g).slice(0, 2).map(s => s.name)).toEqual(['Test one', 'Test two']);
});
it('counts the resources among the facts, so a draft one is noticed', () => {
  const g = structuredClone(guide);
  g.resources.items[0]!.draft = true;
  expect(guideFacts(g).filter(f => f.draft).map(f => f.at)).toEqual([`resources/${g.resources.items[0]!.id}`]);
});

describe("the guide's sources", () => {
  const facts = guideFacts(guide);
  it('links a law to the text of that law', () => {
    for (const { source } of facts) {
      if (/^ProstSchG/.test(source.name)) expect(source.url, source.name).toContain('/prostschg/');
      if (/\(RIS\)/.test(source.name)) expect(source.url, source.name).toContain('ris.bka.gv.at');
    }
    expect(read('lib/guide/data.ts')).not.toMatch(/\(RIS\)', 'https:\/\/www\.wien/);
  });
  it('tells works apart by year, and one work by its pages alone', () => {
    const key = (name: string) => sourceKey({ name, url: '', date: null, checked: null } as never);
    expect(key('Workshop 2023')).not.toBe(key('Workshop 2024'));
    expect(key('Report, pp. 17–18')).toBe(key('Report'));
    expect(key('Report, p. 64')).toBe(key('Report'));
  });
  it('counts an unchecked quiz card, flag or myth as a draft', () => {
    const g = structuredClone(guide);
    g.quiz.cards[0]!.draft = true;
    g.myths.items[0]!.draft = true;
    g.flags.cards.find(f => f.source)!.draft = true;
    expect(guideFacts(g).filter(f => f.draft).length).toBe(facts.filter(f => f.draft).length + 3);
  });
});
