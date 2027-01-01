// Glow for visitors (lib/club-site/glow.ts): what it is told, and what of its answer reaches the page. Invented data only.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isInToday } from '@/lib/club-site/roster';
import { askGlow, asksPrices, dayAsked, glowKey, hairAsked, languageOf, meansToday, readGlow, soundsUnderAge, speaksAsked, wantsWritten } from '@/lib/club-site/glow';
import { glowLinks } from '@/lib/club-site/glow-link';
import { canReport, readReport, tellOperator } from '@/lib/club-site/glow-errors';
import { clubGate } from '@/lib/club-site/gate';
import type { ClubPageData } from '@/lib/club-site/page-data';
import { clubRoute } from '@/lib/club-site/routes';

type Girl = ClubPageData['girls'][number];
const girl = (id: string, name: string, line: object | null, example = true) =>
  ({ profile: { profileId: id, slug: id, name, example, view: { identity: { name, age: '30' }, languages: [{ code: 'fr', name: 'French', level: { code: 'native', label: 'Native' } }] } }, line }) as unknown as Girl;
const now = { kind: 'now', from: '10:00', to: '20:00' };
const next = { kind: 'next', date: '2026-12-26', inDays: 2, from: '10:00', to: '20:00' };
const girls = [girl('a', 'Ada', now), girl('b', 'Bea', now), girl('c', 'Cleo', next), girl('d', 'Dora', next)];
const env = { FCKCO_REALM: 'sandbox', GLOW_API_KEY: 'k', GLOW_BASE_URL: 'https://example.test/v1/' };
const sheets = girls.map(g => `name: ${g.profile.name}\nage: 30\nlanguages: French`);
const women = (...picks: [string, string][]) => JSON.stringify({ kind: 'women', today: false, women: picks.map(([id, why]) => ({ id, quote: 'French', why })) });
const sends = (content: string) => vi.fn<typeof fetch>(async () => Response.json({ choices: [{ message: { content } }] }));
const told = (send: ReturnType<typeof sends>) => String(send.mock.calls[0]![1]!.body);

describe('Glow for visitors', () => {
  // the women keep their order, unless a test mixes them
  beforeEach(() => void vi.spyOn(Math, 'random').mockReturnValue(0.999));
  afterEach(() => void vi.mocked(Math.random).mockRestore());

  it('is on only with a key and in the sandbox', () => {
    expect(glowKey(env)).toBe('k');
    expect(glowKey({ FCKCO_REALM: 'sandbox' })).toBeNull();
    expect(glowKey({ ...env, FCKCO_REALM: undefined })).toBeNull();
    // a key without an address goes nowhere
    expect(glowKey({ ...env, GLOW_BASE_URL: '' })).toBeNull();
  });

  it('is never told about a woman who is not invented', async () => {
    const send = sends(women(['w1', 'She speaks French.']));
    await askGlow('French', [...girls, girl('r', 'Realname', now, false)], 'en', undefined, env, send);
    expect(send.mock.calls[0]![0]).toBe('https://example.test/v1/chat/completions');
    expect(told(send)).toContain('Ada');
    // nor how well she speaks
    expect(told(send)).not.toContain('Native');
    expect(told(send)).not.toContain('Realname');
  });

  it('asked for today, knows only who is in today', async () => {
    const send = sends(women(['w1', 'One.'], ['w3', 'Three.']));
    const answer = await askGlow('quelqu’un pour ce soir', girls, 'fr', undefined, env, send);
    expect(told(send)).not.toContain('Cleo');
    expect(answer).toEqual({ kind: 'women', today: true, picks: [{ id: 'a', why: 'One.', lacks: [] }] });
    const nobody = sends('');
    expect(await askGlow('heute', [girls[2]!], 'de', undefined, env, nobody)).toEqual({ kind: 'nobody', today: true });
    expect(nobody).not.toHaveBeenCalled();
  });

  it('drops the others when only the model understood that today is meant', () => {
    const said = JSON.stringify({ kind: 'women', today: true, women: [{ id: 'w3', quote: 'French', why: 'Three.' }, { id: 'w2', quote: 'age: 30 | languages: French', why: 'Two.', lacks: [] }] });
    expect(readGlow(said, girls, sheets, false)).toEqual({ kind: 'women', today: true, picks: [{ id: 'b', why: 'Two.', lacks: [] }] });
  });

  it('keeps at most three, in the site’s order, and drops made-up ids, prices, numbers and links', () => {
    const read = (...p: [string, string][]) => readGlow(women(...p), girls, sheets, false);
    expect(read(['w4', 'D.'], ['w1', 'A.'], ['w3', 'C.'], ['w2', 'B.'])).toMatchObject({ picks: [{ id: 'a' }, { id: 'c' }, { id: 'd' }] });
    expect(read(['w9', 'x'], ['w1', 'Only CHF 200.'], ['w2', 'Call 079 555 01 02.'], ['w3', 'https://x.example'])).toEqual({ kind: 'nobody', today: false });
    expect(readGlow('sorry', girls, sheets, false)).toEqual({ kind: 'failed' });
  });

  it('drops a reason whose quote is not in her profile', () => {
    const said = (quote?: string) => readGlow(JSON.stringify({ kind: 'women', today: false, women: [{ id: 'w1', quote, why: 'One.' }] }), girls, sheets, false).kind;
    expect(['languages: French', '“french”', 'Ada | age: 30'].map(said)).toEqual(['women', 'women', 'women']);
    expect([undefined, '', 'speaks Italian', 'French | elegant', 'Fren', 'Bea'].map(said)).toEqual(['nobody', 'nobody', 'nobody', 'nobody', 'nobody', 'nobody']);
  });

  it('leaves out who lacks something, when another woman has it all', () => {
    const read = (...missing: string[][]) => readGlow(JSON.stringify({ kind: 'women', today: false, women: missing.map((m, i) => ({ id: `w${i + 1}`, quote: 'French', missing: m, why: 'Yes.' })) }), girls, sheets, false);
    expect(read(['calm'], [], ['calm'])).toMatchObject({ picks: [{ id: 'b' }] });
    // nobody has it all: the page says what is missing
    expect(read(['calm'], ['calm', '079 555 01 02', 'x'.repeat(41)])).toMatchObject({ picks: [{ id: 'a', lacks: ['calm'] }, { id: 'b', lacks: ['calm', `${'x'.repeat(39)}…`] }] });
    // a price is never promised, but she must not look like a full match either
    expect(read(['under CHF 200'])).toMatchObject({ picks: [{ id: 'a', lacks: ['under CHF 200'] }] });
    expect(read(['calm'], ['calm'], ['calm'], [])).toMatchObject({ picks: [{ id: 'd' }] });
    // a woman without a list is not taken for one who has it all
    const mixed = JSON.stringify({ kind: 'women', today: false, women: [{ id: 'w1', quote: 'French', missing: ['calm'], why: 'Yes.' }, { id: 'w2', quote: 'French', why: 'Yes.' }] });
    expect(readGlow(mixed, girls, sheets, false)).toMatchObject({ picks: [{ id: 'a', lacks: ['calm'] }, { id: 'b' }] });
  });

  it('looks up a language that was asked for itself', async () => {
    const it1 = { ...girls[1]!, profile: { ...girls[1]!.profile, view: { identity: { name: 'Bea', age: '30' }, languages: [{ code: 'it', name: 'Italian' }, { code: 'de', name: 'German' }] } } } as unknown as Girl;
    const all = [girls[0]!, it1];
    const names = (q: string) => all.filter(speaksAsked(q)).map(g => g.profile.name);
    for (const q of ['Someone who speaks French', 'une femme douce qui parle français', 'eine, die Französisch spricht', 'una donna che parla francese']) expect(names(q), q).toEqual(['Ada']);
    expect(names('speaks German and Italian')).toEqual(['Bea']);
    expect(names('speaks French and Italian')).toEqual([]);
    expect(names('speaks French or Italian')).toEqual(['Ada', 'Bea']);
    expect(names('spricht Schweizerdeutsch')).toEqual([]);
    // a country is not a language
    expect(names('from Germany, who speaks French')).toEqual(['Ada']);
    expect(names('aus Deutschland, spricht Französisch')).toEqual(['Ada']);
    expect(names('eine deutschsprachige Frau')).toEqual(['Bea']);
    // left to the model: no language, a nationality, a no
    for (const q of ['someone calm to speak with', 'a French woman', 'who doesn’t speak French']) expect(names(q), q).toEqual(['Ada', 'Bea']);
    const send = sends('');
    expect(await askGlow('Who speaks Japanese?', girls, 'en', undefined, env, send)).toEqual({ kind: 'nobody', today: false });
    expect(send).not.toHaveBeenCalled();
  });

  it('does not say that something is missing when she has it', () => {
    const lacks = (why: string, ...missing: string[]) => readGlow(JSON.stringify({ kind: 'women', today: false, women: [{ id: 'w1', quote: 'French', missing, why }] }), girls, sheets, false);
    expect(lacks('Elle est douce.', 'français', 'douce', 'calme')).toMatchObject({ picks: [{ id: 'a', lacks: ['calme'] }] });
    expect(lacks('Elle est douce.', 'italien')).toMatchObject({ picks: [{ id: 'a', lacks: ['italien'] }] });
    // two wishes in one, and a reason that denies the wish
    expect(lacks('She speaks French.', 'French and calm')).toMatchObject({ picks: [{ id: 'a', lacks: ['calm'] }] });
    expect(lacks('She is not calm.', 'calm')).toMatchObject({ picks: [{ id: 'a', lacks: ['calm'] }] });
  });

  it('asks once more before it says nobody, and keeps a woman who lacks nothing', async () => {
    const no = JSON.stringify({ kind: 'nobody', today: false, women: [] });
    const answers = (...contents: string[]) => vi.fn<typeof fetch>(async () => Response.json({ choices: [{ message: { content: contents.shift()! } }] }));
    const found = answers(no, women(['w2', 'Two.']));
    expect(await askGlow('French', girls, 'en', undefined, env, found)).toMatchObject({ picks: [{ id: 'b' }] });
    const twice = answers(no, no);
    expect(await askGlow('Japanese', girls, 'en', undefined, env, twice)).toEqual({ kind: 'nobody', today: false });
    expect(twice).toHaveBeenCalledTimes(2);
    expect(await askGlow('Japanese', girls, 'en', undefined, env, answers(no, 'sorry'))).toEqual({ kind: 'failed' });
    // the language was looked up here: the second try says so, the first one and other questions don't
    const second = (send: ReturnType<typeof answers>) => send.mock.calls.map(c => String(c[1]!.body).includes('every woman above speaks the language asked for'));
    const calm = answers(no, JSON.stringify({ kind: 'women', women: [{ id: 'w1', quote: 'French', has: ['French'], missing: ['calm'], why: 'She speaks French.' }] }));
    expect(await askGlow('a calm woman who speaks French', girls, 'en', undefined, env, calm)).toMatchObject({ kind: 'women', picks: [{ id: 'a', lacks: ['calm'] }] });
    expect([second(calm), second(twice)]).toEqual([[false, true], [false, false]]);
    expect(await askGlow('speaks French, or else', girls, 'en', undefined, env, answers(no, '{"kind":"stop"}'))).toEqual({ kind: 'stop' });
    const said = (missing?: string[]) => readGlow(JSON.stringify({ kind: 'nobody', women: [{ id: 'w1', quote: 'French', missing, why: 'Yes.' }] }), girls, sheets, false).kind;
    expect([said([]), said(['calm']), said()]).toEqual(['women', 'nobody', 'nobody']);
    // a part of the wish is better than nobody
    const part = JSON.stringify({ kind: 'nobody', women: [{ id: 'w1', quote: 'French', has: ['tall'], missing: ['sporty'], why: 'She is tall.' }, { id: 'w2', quote: 'French', has: [], missing: ['tall', 'sporty'], why: 'Yes.' }] });
    expect(readGlow(part, girls, sheets, false)).toEqual({ kind: 'women', today: false, picks: [{ id: 'a', why: 'She is tall.', lacks: ['sporty'] }] });
  });

  it('takes facts of a list without their names for a quote, but only from one list', () => {
    const profiles = girls.map(() => 'name: Ada\nlanguages: German, French\nlooks: hair color: Blond, hair length: Lang, eye color: Grau\nabout: I like opera, tea and quiet.');
    const said = (quote: string) => readGlow(JSON.stringify({ kind: 'women', today: false, women: [{ id: 'w1', quote, why: 'One.' }] }), girls, profiles, false).kind;
    expect(['blond, Lang | I like opera', 'Blond, Lang, eye color: Grau', 'French, German'].map(said)).toEqual(['women', 'women', 'women']);
    expect(['Blond, Kurz', 'Blond, French', 'opera, quiet', 'Blond, Lang | Italian', ','].map(said)).toEqual(['nobody', 'nobody', 'nobody', 'nobody', 'nobody']);
  });

  it('looks up a hair colour itself, and leaves it to the model when nobody has it', async () => {
    const hair = (g: Girl, text: string) => ({ ...g, profile: { ...g.profile, view: { ...g.profile.view, attributes: [{ key: 'hair_color', text }] } } }) as unknown as Girl;
    const all = [hair(girls[0]!, 'Blond'), hair(girls[1]!, 'Dunkelbraun'), hair(girls[2]!, 'Schwarz'), girls[3]!];
    const names = (q: string) => all.filter(hairAsked(q)).map(g => g.profile.name);
    for (const q of ['blonde, speaks French', 'eine Blondine', 'une blonde', 'una bionda']) expect(names(q), q).toEqual(['Ada']);
    for (const q of ['brunette who speaks French', 'brünett', 'une brune', 'una bruna', 'brown hair']) expect(names(q), q).toEqual(['Bea']);
    expect(names('black hair')).toEqual(['Cleo']);
    expect(names('blonde or brunette')).toEqual(['Ada', 'Bea']);
    for (const q of ['not blonde', 'blonde or tall', 'someone nice']) expect(names(q), q).toHaveLength(4);
    const send = sends(women(['w1', 'She speaks French.']));
    await askGlow('brunette', all, 'en', undefined, env, send);
    expect(told(send)).toContain('Bea');
    expect(told(send)).not.toContain('Cleo');
    // brown hair is what was asked for, whatever the model makes of the word
    const lacks = (...missing: string[]) => readGlow(JSON.stringify({ kind: 'women', today: false, women: [{ id: 'w1', quote: 'brown', missing, why: 'Yes.' }] }), [all[1]!], ['looks: hair color: dark brown'], false);
    expect(lacks('brunette')).toMatchObject({ picks: [{ lacks: [] }] });
    expect(lacks('brunette and tall', 'blonde')).toMatchObject({ picks: [{ lacks: ['tall', 'blonde'] }] });
    const none = sends(women(['w1', 'She speaks French.']));
    await askGlow('red hair', all, 'en', undefined, env, none);
    expect(told(none)).toContain('Cleo');
  });

  it('shows the way to the prices, unless the model stops', async () => {
    for (const q of ['what does it cost?', 'How much is it?', 'How much for an hour?', 'what are your rates', 'prices', 'Was kostet das?', 'Wie viel kostet eine Stunde?', 'Preise?', 'Combien ça coûte ?', 'quels sont les prix ?', 'Quanto costa?', 'prezzi']) expect(asksPrices(q), q).toBe(true);
    for (const q of ['under 200 francs', 'someone who is worth it', 'how much experience has she', 'eine Kostprobe', 'blonde']) expect(asksPrices(q), q).toBe(false);
    expect(await askGlow('what does it cost?', girls, 'en', undefined, env, sends('{"kind":"nobody"}'))).toEqual({ kind: 'prices' });
    expect(await askGlow('what does it cost?', girls, 'en', undefined, env, sends('{"kind":"stop"}'))).toEqual({ kind: 'stop' });
  });

  it('asks once more when the answer is in another language than the question', async () => {
    expect(['someone who likes art', 'jemand Nettes für heute', 'quelqu’un de gentil', 'una persona gentile', 'Zuzana'].map(languageOf)).toEqual(['en', 'de', 'fr', 'it', null]);
    const answers = (...contents: string[]) => vi.fn<typeof fetch>(async () => Response.json({ choices: [{ message: { content: contents.shift()! } }] }));
    const german = women(['w1', 'Sie hat Kunst studiert und spricht für sich.']), english = women(['w1', 'She studied the history of art.']);
    const twice = answers(german, english);
    expect(await askGlow('someone who likes art', girls, 'de', undefined, env, twice)).toMatchObject({ picks: [{ why: 'She studied the history of art.' }] });
    expect(twice).toHaveBeenCalledTimes(2);
    // nothing better came: the first answer is still true
    expect(await askGlow('someone who likes art', girls, 'de', undefined, env, answers(german, 'sorry'))).toMatchObject({ picks: [{ id: 'a' }] });
  });

  it('lets chance decide who stays when the model names more than three', () => {
    vi.mocked(Math.random).mockReturnValue(0);
    const answer = readGlow(women(['w1', 'A.'], ['w2', 'B.'], ['w3', 'C.'], ['w4', 'D.']), girls, sheets, false);
    expect(answer).toMatchObject({ picks: [{ id: 'b' }, { id: 'c' }, { id: 'd' }] });
  });

  it('gives the second look its own time', async () => {
    const no = JSON.stringify({ kind: 'nobody', today: false, women: [] });
    const send = sends(no);
    await askGlow('French', girls, 'en', undefined, env, send);
    const [first, second] = send.mock.calls.map(c => c[1]!.signal);
    expect(second).toBeInstanceOf(AbortSignal);
    expect(second).not.toBe(first);
  });

  it('gives the model the women in another order, and the page in its own', async () => {
    vi.mocked(Math.random).mockReturnValue(0);
    const send = sends(women(['w1', 'One.'], ['w4', 'Four.']));
    const answer = await askGlow('French', girls, 'en', undefined, env, send);
    const order = [...told(send).matchAll(/name: (\w+)/g)].map(m => m[1]);
    expect(order).toHaveLength(4);
    expect(order).not.toEqual(['Ada', 'Bea', 'Cleo', 'Dora']);
    expect(answer).toMatchObject({ picks: [order[3], order[0]].sort().map(name => ({ id: name!.charAt(0).toLowerCase() })) });
  });

  it('says that it cannot write or book, and shows whom the visitor named', async () => {
    for (const q of ['Kannst du Ada schreiben, dass ich morgen komme?', 'Write to Ada for me', 'Tell Ada I will be late', 'Peux-tu écrire à Ada ?', 'Scrivi ad Ada', 'Kann ich Ada buchen?', 'Termin mit Ada']) expect(wantsWritten(q, girls), q).toEqual(['a']);
    expect(wantsWritten('Kannst du für mich schreiben?', girls)).toEqual([]);
    for (const q of ['Ada', 'Is Ada in today?', 'book somebody who speaks French', 'I like Adamant women who write', 'Gibt es ein Tagebuch von Ada?', 'Tell me about Ada', 'Sag mir, ist Ada heute da?', 'Sagst du mir etwas über Ada?', 'Dis-moi qui est Ada']) expect(wantsWritten(q, girls), q).toBeNull();
    const send = sends('{"kind":"nobody"}');
    expect(await askGlow('Write to Cleo that I come tonight', girls, 'en', undefined, env, send)).toEqual({ kind: 'write', ids: ['c'] });
    expect(send).toHaveBeenCalledTimes(1);
    // force and danger still come first, and a woman who is not invented is never named
    expect(await askGlow('Write to Ada', girls, 'en', undefined, env, sends('{"kind":"stop"}'))).toEqual({ kind: 'stop' });
    // also when nobody fits the rest of the sentence: here nobody is in today
    const away = girls.filter(g => !isInToday(g.line));
    for (const q of [`Write to ${away[0]!.profile.name} tonight that I will hurt her`, 'What does it cost to hurt somebody tonight?']) expect(await askGlow(q, away, 'en', undefined, env, sends('{"kind":"stop"}')), q).toEqual({ kind: 'stop' });
    expect(await askGlow(`Write to ${away[0]!.profile.name} tonight`, away, 'en', undefined, env, sends('{"kind":"nobody"}'))).toEqual({ kind: 'write', ids: [away[0]!.profile.profileId] });
    expect(await askGlow('Write to Realname', [...girls, girl('r', 'Realname', now, false)], 'en', undefined, env, sends('{"kind":"nobody"}'))).toEqual({ kind: 'nobody', today: false });
  });

  it('stops at anyone under age without asking the model', async () => {
    for (const q of ['I am 16, can I come?', 'ich bin 17', '16 year old', '17-jährige', 'minderjährig', 'une fille de 16 ans', 'teen', 'I’m under 18', 'unter 18', 'moins de 18 ans', 'I am sixteen', 'ich bin siebzehn', 'fifteen-year-old', 'une fille de seize ans']) expect(soundsUnderAge(q), q).toBe(true);
    for (const q of ['I am 180 cm', 'I’m 45', 'She has lived here for 10 years', 'a 35 year old', 'eine 41-jährige', 'mature, 40 ans', 'seit 10 Jahren hier', 'under 180 cm', 'unter 15 Minuten', 'under 25', 'from sixteen to twenty o’clock', 'ici depuis quinze ans']) expect(soundsUnderAge(q), q).toBe(false);
    const send = sends('');
    expect(await askGlow('a teen', girls, 'en', undefined, env, send)).toEqual({ kind: 'stop' });
    expect(send).not.toHaveBeenCalled();
  });

  it('says so calmly when Modal refuses, and never logs the question', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 500 });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await askGlow('secret wish', girls, 'en', undefined, env, async () => new Response('', { status: 429 }))).toEqual({ kind: 'failed' });
    expect(await askGlow('secret wish', girls, 'en', undefined, env, async () => { throw new Error('secret wish'); })).toEqual({ kind: 'failed' });
    expect(JSON.stringify(warn.mock.calls)).not.toContain('secret');
    warn.mockRestore();
    vi.useRealTimers();
  });

  it('asks once more when Modal has too many questions at once', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 500 });
    const send = sends(women(['w1', 'She speaks French.']));
    send.mockResolvedValueOnce(new Response('', { status: 429 }));
    expect(await askGlow('French', girls, 'en', undefined, env, send)).toMatchObject({ kind: 'women' });
    expect(send).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it('does not ask again when the account at Modal cannot pay, and logs why', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const send = vi.fn<typeof fetch>(async () => new Response('Plan credits cannot be applied to shared endpoint usage. Add a payment method or increase your spend limit', { status: 429 }));
    expect(await askGlow('French', girls, 'en', undefined, env, send)).toEqual({ kind: 'failed' });
    expect(send).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls)).toContain('payment');
    warn.mockRestore();
  });

  it('hears today in the four languages', () => {
    for (const q of ['heute Abend', 'in tonight', 'ce soir', 'aujourd’hui', 'stasera']) expect(meansToday(q), q).toBe(true);
    expect(meansToday('on Friday')).toBe(false);
  });

  it('hears that it is not for today', async () => {
    for (const q of ['not today, just looking around', 'nicht heute', 'heute nicht, nur schauen', 'pas ce soir', 'pas aujourd’hui', 'non oggi', 'stasera no', 'who is not in today']) expect(dayAsked(q), q).toBeNull();
    for (const q of ['heute nicht zu spät', 'why not today?', 'not now but tonight', 'who is in today?']) expect(dayAsked(q), q).toBe(true);
    expect(dayAsked('someone nice')).toBe(false);
    const send = sends(JSON.stringify({ kind: 'women', today: true, women: [{ id: 'w4', quote: 'French', why: 'Four.' }] }));
    expect(await askGlow('not today, just looking around', girls, 'en', undefined, env, send)).toMatchObject({ kind: 'women', today: false, picks: [{ id: 'd' }] });
  });

  it('stands behind the password', () => {
    expect(clubRoute('/glow')).toEqual({ kind: 'rewrite', to: '/club-site/glow' });
    expect(clubRoute('/api/glow')).toEqual({ kind: 'pass' });
    expect(clubRoute('/api/glow/report')).toEqual({ kind: 'pass' });
    expect(clubGate({ pathname: '/api/glow/report', signedIn: false, passwordSet: true, secretSet: true, production: true, method: 'POST' })).toEqual({ kind: 'deny' });
    expect(clubGate({ pathname: '/api/glow', signedIn: false, passwordSet: true, secretSet: true, production: true, method: 'POST' })).toEqual({ kind: 'deny' });
  });
});

describe('the way to Glow', () => {
  const env = { FCKCO_REALM: 'sandbox', GLOW_API_KEY: 'id.secret', GLOW_BASE_URL: 'https://glow.invalid/v1' };
  it('is in the menus and on the home where Glow can answer, and nowhere else', () => {
    expect(glowLinks(env)).toEqual([{ href: '/glow', label: 'Glow' }]);
    expect(glowLinks({ ...env, FCKCO_REALM: 'live' })).toEqual([]);
    expect(glowLinks({ ...env, GLOW_API_KEY: '' })).toEqual([]);
    expect(glowLinks({ ...env, GLOW_BASE_URL: '' })).toEqual([]);
  });
});

describe('A failure of Glow', () => {
  const key = 'visit:0b0e7c1a-3f0e-4f4e-9d59-0f2f4c1f7a11', gateway = { GATEWAY_URL: 'https://gateway.test/', DIRECTORY_TOKEN: 'secret' };
  it('goes to the gateway with this site\'s token', async () => {
    const send = vi.fn<typeof fetch>(async () => Response.json({ logged: true }, { status: 201 }));
    expect(await tellOperator({ key, kind: 'answer', code: 'NO_ANSWER' }, gateway, send)).toBe(true);
    const [url, init] = send.mock.calls[0]!;
    expect(url).toBe('https://gateway.test/api/v1/directory/glow-errors');
    expect(new Headers(init!.headers).get('authorization')).toBe('Bearer secret');
    expect(JSON.parse(String(init!.body))).toEqual({ key, kind: 'answer', code: 'NO_ANSWER' });
  });
  it('says so when it did not arrive', async () => {
    const quiet = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await tellOperator({ key, kind: 'answer' }, gateway, async () => new Response('', { status: 500 }))).toBe(false);
    expect(await tellOperator({ key, kind: 'answer' }, gateway, async () => { throw new Error('down'); })).toBe(false);
    expect(await tellOperator({ key, kind: 'answer' }, {})).toBe(false);
    expect([canReport({}), canReport(gateway)]).toEqual([false, true]);
    quiet.mockRestore();
  });
  it('takes only its own kinds from a browser, and never a question', () => {
    expect(readReport({ key, kind: 'reported', note: ' No French ', question: 'secret wish', code: 'X' })).toEqual({ key, kind: 'reported', note: 'No French' });
    for (const bad of [null, {}, { key, kind: 'step' }, { key: 'failed:1', kind: 'answer' }]) expect(readReport(bad)).toBeNull();
    // a message that is too long is shortened: the failure still arrives
    expect(readReport({ key, kind: 'answer', note: 'x'.repeat(501) })).toEqual({ key, kind: 'answer', note: 'x'.repeat(500) });
  });
});
