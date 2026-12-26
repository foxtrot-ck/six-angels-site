// /prototype of a club deployment (6 Angels only): her page as an evening, the scroll prototype after Esther's rum page
// (components/club-site/evening/evening-page.tsx). It shows one of the club's INVENTED example women
// (clubs/six-angels/examples.ts, AI-generated and labelled photos) with placeholder silhouettes for her pinned figure,
// so the layout and the scroll timing can be judged before any real picture exists. `?who=<name>` picks another
// example; `?v=kit` is the try-out of the stage's parts on the women grid and "How it works" with a ground switch
// (components/club-site/kit/kit-tryout.tsx); `?v=stage` shows the stage with no scroll on desktop (her-stage-page.tsx: four whole pages around her), and
// `?v=scrub` the scrubbed evening it replaced (evening-scrub-page.tsx), to compare.
//
// The phone profile (components/club-site/phone) is tried here on sandbox data: below 900px `?v=stage` is her page in
// the club's phone layout, and `?v=roster` is a small roster whose cards open it. `&layout=sheet|tabs` shows the other
// layout without touching the club's setting; `&figure=standin` puts the placeholder figure in place of her generated
// looks; `&looks=1` (to 4) cuts her looks, to see the page of a woman with one look; `&panels=raised` opens
// Tabs with her screen as a raised sheet. Linked from nowhere; behind the site password like every page. Not wired to the gateway: no real profile
// is ever shown here.
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EveningPage, type EveningProfile } from '@/components/club-site/evening/evening-page';
import { EveningScrubPage } from '@/components/club-site/evening/evening-scrub-page';
import { HerStagePage } from '@/components/club-site/evening/her-stage-page';
import { KitTryout, type TryGirl } from '@/components/club-site/kit/kit-tryout';
import { Silhouette } from '@/components/club-site/evening/silhouettes';
import { RosterOpen } from '@/components/club-site/phone/open-from-roster';
import { PhoneProfile } from '@/components/club-site/phone/phone-profile';
import { phoneWords } from '@/components/club-site/phone/words';
import ph from '@/components/club-site/phone/phone.module.css';
import { isPhoneChoice, isPhoneLayout, PHONE_CHOICE_COOKIE, phoneChoice, phoneLayout } from '@/lib/club-site/phone-layout';
import { exampleLooks, placeholderLooks } from '@/components/club-site/evening/from-club';
import { eveningWords } from '@/components/club-site/evening/words';
import { EXAMPLE_PHOTO, EXAMPLES, examplePhoto, type ExampleProfile } from '@/clubs/six-angels/examples';
import { STAND_IN } from '@/clubs/six-angels/looks';
import { houseById, housePhotoSrc, HOUSES } from '@/clubs/six-angels/houses';
import { angelsWords } from '@/clubs/six-angels/words';
import { clubOnly } from '@/lib/club-site/guard';
import { requireClubConfig } from '@/lib/club-site/mode';
import { telHref, whatsappHref } from '@/lib/club-site/contact';
import { serviceLabel } from '@/lib/club-site/profile-adapter';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Her page as an evening (prototype)' };

const L = 'en';
/** the studio picture behind her, once generated (public/club-art/six-angels/backdrop/) */
const BACKDROP: string | undefined = undefined;
const W = eveningWords(L);
const AI = 'AI-generated';
/** the three offers she shows first (she picks them; the prototype picks from her list) */
const PICKS = ['gfe', 'dinner_date', 'striptease', 'roleplay', 'massage_relaxing', 'kissing'];
const LEVEL: Record<string, string> = { native: 'first language', fluent: 'fluent', conversational: 'conversational', basic: 'basic' };

const lang = (code: string) => new Intl.DisplayNames([L], { type: 'language' }).of(code) ?? code;
const country = (code: string) => new Intl.DisplayNames([L], { type: 'region' }).of(code) ?? code;
const slugOf = (ex: ExampleProfile) => ex.name.toLowerCase();

function sentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+/g)?.map(t => t.trim()) ?? [text];
}

function profileOf(ex: ExampleProfile, phone: string | null, whatsapp: string | null): EveningProfile {
  const house = houseById(ex.house);
  const said = sentences(ex.bio[L]);
  const quote = said.length > 1 ? said.at(-1) : undefined;
  const offered = ex.offered.filter(o => o !== 'protected_only');
  const picked = PICKS.filter(o => offered.includes(o)).slice(0, 3);
  const photos = ([1, 2, 3] as const).map(n => ({
    src: examplePhoto(ex, n, 800),
    full: examplePhoto(ex, n),
    alt: ex.photos[n - 1]?.[L] ?? `${ex.name}, photo ${n}`,
    width: EXAMPLE_PHOTO.width,
    height: EXAMPLE_PHOTO.height,
    aiLabel: AI,
  }));
  // the women before and after her in the examples' order, wrapping round
  const all = Object.values(EXAMPLES);
  const at = all.findIndex(o => o.name === ex.name);
  const others = [all.at(at - 1), all[(at + 1) % all.length]]
    .filter((o): o is (typeof all)[number] => !!o && o.name !== ex.name)
    .map(o => ({ name: o.name, href: `/prototype?who=${slugOf(o)}`, status: 'In today', ground: o.ground, figure: exampleLooks(o.name, W, AI)?.find(l => l.id === 'dress')?.src, photo: { src: examplePhoto(o, 1, 800), alt: '', aiLabel: AI } }));
  const rooms = [...(house ? [house] : []), ...HOUSES.filter(h => h.id !== ex.house)].slice(0, 3).map(h => ({ src: housePhotoSrc(h, 800), alt: `A room at the ${h.town} venue (example picture)` }));
  const write = whatsappHref(whatsapp ?? undefined, `Hello, I would like to see ${ex.name}.`);
  return {
    name: ex.name,
    age: ex.age,
    intro: quote ? [said.slice(0, -1).join(' ')] : [ex.bio[L]],
    lead: ex.headline[L],
    quote,
    control: `This page is written and controlled by ${ex.name}. She sets her offers, boundaries and hours, and can pause or remove it at any time. Photos are shown only with her consent.`,
    status: 'In today',
    endLine: `${ex.name} is in today. Write or call to arrange a visit.`,
    house: house ? { town: house.town, href: `/venues/${house.id}` } : undefined,
    brief: { from: country(ex.nationality), languages: ex.languages.map(l => lang(l.code)).join(' · ') },
    facts: [
      { k: 'Languages', v: ex.languages.map(l => `${lang(l.code)} (${LEVEL[l.level]})`).join(', ') },
      { k: 'From', v: country(ex.nationality) },
      { k: 'Looks', v: `${ex.height_cm} cm, ${ex.hair_length} ${ex.hair_colour} hair, ${ex.eye_colour} eyes` },
      { k: 'Build', v: ex.build.charAt(0).toUpperCase() + ex.build.slice(1) },
      { k: 'Age', v: String(ex.age) },
    ],
    offers: { picked: picked.map(o => ({ label: serviceLabel(o, L) })), all: offered.map(o => ({ label: serviceLabel(o, L) })) },
    limits: { condom: ex.offered.includes('protected_only') || ex.boundaries.includes('bareback'), not: ex.boundaries.filter(b => b !== 'bareback').map(b => serviceLabel(b, L)) },
    photos,
    picks: [0, 1, 2],
    looks: exampleLooks(ex.name, W, AI) ?? placeholderLooks(W),
    rooms,
    week: [],
    others,
    write,
    call: phone ? telHref(phone) : null,
    questions: [
      { title: 'How do I arrange a visit?', body: `Write or call the club's one number. Say that you would like to see ${ex.name}, and when. She says yes or no.` },
      { title: 'When do I get the address?', body: 'With her confirmation. The address of the flat is nowhere online.' },
      { title: 'What does it cost?', body: 'She sets her own prices. Time, length and price are agreed with her directly, before anything starts. Extras are agreed up front too.' },
      { title: 'Is there something for coming back?', body: 'Every 6th visit is half the time price: five visits within twelve months, then the sixth at 50%. Extras not included, two hours at most.' },
    ],
    notice: `Prototype · ${ex.name} is an invented example, not a real person · the figure is a placeholder · photos are AI-generated`,
  };
}

/** the sandbox's own roster: the invented examples as cards, each opening her page in the phone layout */
function Roster({ query, standin }: { query: string; standin: boolean }) {
  const PW = phoneWords(L);
  const all = Object.values(EXAMPLES);
  // Vera first (the stand-in): she is the one with generated looks
  const order = [...all.filter(e => slugOf(e) === STAND_IN), ...all.filter(e => slugOf(e) !== STAND_IN)];
  return (
    <main className={ph.roster}>
      <RosterOpen prefixes={['/prototype?v=stage']} />
      <h1>{PW.rosterTitle}</h1>
      <ul className={ph.rosterCards}>
        {order.map(ex => {
          const look = standin ? undefined : exampleLooks(ex.name, W, AI)?.find(l => l.id === 'dress')?.src;
          const house = houseById(ex.house);
          return (
            <li key={ex.name}>
              <Link href={`/prototype?v=stage&who=${slugOf(ex)}${query}`} className={ph.rosterCard} data-roster-card="">
                {/* eslint-disable-next-line @next/next/no-img-element -- club art behind the password */}
                {look ? <img src={look} alt="" /> : <Silhouette look="dress" />}
                <b>
                  {ex.name}, {ex.age}
                </b>
                <small>{[house ? W.house(house.town) : null, 'In today'].filter(Boolean).join(' · ')}</small>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className={ph.rosterNote}>Prototype · invented examples, not real people · the figures are placeholders or AI-generated</p>
    </main>
  );
}

/** the try-out's grid (?v=kit): every example woman; the first half count as in today, so both states of a card show */
function tryGirls(): TryGirl[] {
  const all = Object.values(EXAMPLES);
  const days = ['Fri', 'Sat', 'Sun', 'Mon'];
  return all.map((ex, i) => {
    const today = i < Math.ceil(all.length / 2);
    return { name: ex.name, age: ex.age, photo: examplePhoto(ex, 1, 800), today, when: today ? 'Today' : `Next in: ${days[i % days.length]}`, town: houseById(ex.house)?.town ?? '', href: `/prototype?v=stage&who=${slugOf(ex)}` };
  });
}

function tryWords() {
  const w = angelsWords(L);
  return {
    notice: 'Try-out · the women are invented examples, not real people · photos are AI-generated · days are made up',
    women: 'Women',
    how: w.how.title,
    kicker: '6 Angels',
    lead: w.how.lead,
    today: 'In today',
    all: 'All',
    ai: AI,
    visit: w.how.visit,
    herTerms: w.how.herTerms,
    practicalTitle: w.how.practicalTitle,
    steps: w.how.steps,
    discretionTitle: w.how.discretionTitle,
    discretion: w.how.discretion,
    faqTitle: w.club.faqTitle,
    faq: w.club.faq.map(f => ({ q: f.q, a: f.a })),
    write: w.landing.whatsapp,
    call: w.cta.call,
  };
}

export default async function PrototypePage({ searchParams }: { searchParams: Promise<{ who?: string; v?: string; bg?: string; curtain?: string; layout?: string; figure?: string; looks?: string; panels?: string; ground?: string; card?: string; page?: string }> }) {
  clubOnly();
  const config = requireClubConfig();
  if (config.chrome !== 'angels') notFound();
  const { who, v, bg, curtain, layout: asked, figure, looks, panels, ground, card, page } = await searchParams;
  const contact = config.contact.template === 'central' || config.contact.template === 'mixed' ? config.contact : null;
  // the stage's parts tried on the women grid and "How it works", with a ground switch
  if (v === 'kit') return <KitTryout girls={tryGirls()} w={tryWords()} write={whatsappHref(contact?.whatsapp ?? contact?.phone ?? undefined) ?? null} call={contact?.phone ? telHref(contact.phone) : null} start={{ ground, card, page }} />;
  // the phone layout: ?layout= to look at one, else the pick kept by the switch on her page, else the club's setting
  const kept = config.phoneLayoutSwitch ? (await cookies()).get(PHONE_CHOICE_COOKIE)?.value : undefined;
  const start = isPhoneLayout(asked) ? phoneChoice(asked, panels === 'raised') : isPhoneChoice(kept) ? kept : phoneChoice(phoneLayout(config.phoneProfile));
  const standin = figure === 'standin';
  const cut = Math.min(4, Math.max(0, Number(looks) || 0));
  const query = `${isPhoneLayout(asked) ? `&layout=${asked}` : ''}${standin ? '&figure=standin' : ''}${cut ? `&looks=${cut}` : ''}${panels === 'raised' ? '&panels=raised' : ''}`;
  if (v === 'roster') return <Roster query={query} standin={standin} />;
  const ex = Object.values(EXAMPLES).find(e => slugOf(e) === (who ?? STAND_IN).toLowerCase());
  if (!ex) notFound();
  // the grey studio behind her (?bg=off: the dark page as before); the plain CSS sweep until its picture exists
  const p = { ...profileOf(ex, contact?.phone ?? null, contact?.whatsapp ?? contact?.phone ?? null), backdrop: bg === 'off' ? undefined : (BACKDROP ?? (true as const)), clothCurtain: curtain === 'cloth' };
  // the stage: four whole pages around her, tabs under her feet; ?v=scrub keeps the scrubbed evening it replaced, to compare
  if (v === 'stage') {
    const forPhone = { ...p, ...(standin ? { looks: placeholderLooks(W) } : {}) };
    if (cut) forPhone.looks = forPhone.looks.slice(0, cut);
    return (
      <HerStagePage
        w={W}
        back="/prototype?v=stage"
        p={{ ...p, others: p.others.map(o => ({ ...o, href: `${o.href}&v=stage` })) }}
        phone={<PhoneProfile p={forPhone} w={W} pw={phoneWords(L)} start={start} switchable={config.phoneLayoutSwitch} back={`/prototype?v=roster${query}`} />}
      />
    );
  }
  if (v === 'scrub') return <EveningScrubPage w={W} back="/prototype?v=scrub" p={{ ...p, others: p.others.map(o => ({ ...o, href: `${o.href}&v=scrub` })) }} />;
  return <EveningPage w={W} back="/prototype" p={p} />;
}
