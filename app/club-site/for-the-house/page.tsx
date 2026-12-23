// /for-the-house of a club deployment: the owner layer of a pitch preview (club-sites shared fix pack §2) —
// what the club, its workers and its guests get, the cost model, who keeps the roster current, the launch
// steps, what the club must supply, and the objections, with one next step. Pitch mode only (isPitchSite);
// a live club site answers 404 here. Nothing on this page invents a price, a fact about the club, or a
// contact: the walkthrough CTA renders as a link only when config.ownerContact names a monitored address
// f-ck.co has confirmed (never the guest placeholder number).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageTransition } from '@/components/site/page-transition';
import { isPitchSite } from '@/lib/club-site/config';
import { isPlaceholderText } from '@/lib/club-site/contact';
import { clubOnly } from '@/lib/club-site/guard';
import { clubStrings, fill } from '@/lib/club-site/i18n';
import { clubLocale } from '@/lib/club-site/locale';
import { isClubMode, requireClubConfig } from '@/lib/club-site/mode';

export const dynamic = 'force-dynamic';

const WORDS = {
  en: {
    title: 'For the club',
    lead: 'This preview is {club}’s future guest site, built by f-ck.co. The profiles in it are samples. This page is the offer behind the design.',
    clubGets: 'What the club gets',
    clubGetsBody: [
      'A site in your own name and look: who is in, prices, hours, arrival — answered before the first message, in your guests’ languages.',
      'One roster the club keeps current; every page reads it, so the site never contradicts itself.',
      'The Guide: sourced, unembarrassed answers that filter for respectful guests and make the club look serious to workers, landlords and payment providers.',
    ],
    workersGet: 'What your workers get',
    workersGetBody: [
      'A profile each woman writes and controls herself: her offers, boundaries, hours and photos, shown only with her consent.',
      'She can pause or remove her page at any time. Nothing goes live in her name without her approval of every word.',
      'Enquiries reach the club, never her private number.',
    ],
    guestsGet: 'What guests get',
    guestsGetBody: [
      'Who is in today and this week, what a visit costs in total, and how arrival works — before they write.',
      'Clear boundaries and a discreet way in: no account, no app, nothing that needs a real name.',
    ],
    cost: 'Cost',
    costBody: [
      'f-ck.co takes no cut of bookings, sells no placement and sells no data. What the club pays for building and running the site is agreed in writing before launch; this preview invents no price.',
    ],
    roster: 'Who updates the roster',
    rosterBody: [
      'The club, from one console page: tonight’s line-up in a minute, the week in a few. Each woman can also keep her own hours current. The site shows only what the roster says — a day with nobody on it reads “roster to follow”, never a guess.',
    ],
    launch: 'Launch, step by step',
    launchBody: [
      '1. A 20-minute walkthrough of this preview, together.',
      '2. The club confirms its facts: hours, prices, entry, photos of the venues.',
      '3. Each woman claims her draft profile, edits it, and approves it — or deletes it.',
      '4. The site goes live under the club’s own domain, with the real roster.',
    ],
    supply: 'What the club supplies',
    supplyBody: [
      'Confirmed hours and prices (including entry), photos of the venues it has the right to show, and one person who keeps the roster current. Nothing about the women is published from club paperwork alone — each profile is hers to approve.',
    ],
    objections: 'The usual questions',
    objectionsBody: [
      ['“Our women won’t want profiles.”', 'Then none appear. A profile exists only when the woman herself has approved it, and she can pause or remove it at any time.'],
      ['“We already have a website.”', 'Keep it until this one earns its place: clearer prices, a roster that agrees with itself, and the Guide your competitors cannot copy.'],
      ['“Who owns the content?”', 'The women own their profiles; the club owns its own content. f-ck.co runs the infrastructure and takes no cut.'],
    ] as [string, string][],
    cta: 'Book a 20-minute walkthrough',
    ctaPending: 'Walkthrough booking opens once f-ck.co confirms the contact for this preview.',
  },
  de: {
    title: 'Für den Club',
    lead: 'Diese Vorschau ist die künftige Gäste-Website von {club}, gebaut von f-ck.co. Die Profile darin sind Beispiele. Diese Seite ist das Angebot hinter dem Design.',
    clubGets: 'Was der Club bekommt',
    clubGetsBody: [
      'Eine Website im eigenen Namen und Look: wer da ist, Preise, Öffnungszeiten, Ankunft — beantwortet vor der ersten Nachricht, in den Sprachen Ihrer Gäste.',
      'Ein Dienstplan, den der Club aktuell hält; jede Seite liest ihn, also widerspricht sich die Website nie.',
      'Der Guide: belegte, ungenierte Antworten, die respektvolle Gäste filtern und den Club gegenüber Frauen, Vermietern und Zahlungsanbietern seriös wirken lassen.',
    ],
    workersGet: 'Was Ihre Frauen bekommen',
    workersGetBody: [
      'Ein Profil, das jede Frau selbst schreibt und kontrolliert: ihre Angebote, Grenzen, Zeiten und Fotos, gezeigt nur mit ihrer Zustimmung.',
      'Sie kann ihre Seite jederzeit pausieren oder entfernen. Nichts geht in ihrem Namen live, ohne dass sie jedes Wort freigegeben hat.',
      'Anfragen erreichen den Club, nie ihre private Nummer.',
    ],
    guestsGet: 'Was Gäste bekommen',
    guestsGetBody: [
      'Wer heute und diese Woche da ist, was ein Besuch insgesamt kostet und wie die Ankunft läuft — bevor sie schreiben.',
      'Klare Grenzen und ein diskreter Weg hinein: kein Konto, keine App, nichts, das einen echten Namen braucht.',
    ],
    cost: 'Kosten',
    costBody: [
      'f-ck.co nimmt keinen Anteil an Buchungen, verkauft keine Platzierung und keine Daten. Was der Club für Bau und Betrieb der Website zahlt, wird vor dem Start schriftlich vereinbart; diese Vorschau erfindet keinen Preis.',
    ],
    roster: 'Wer den Dienstplan pflegt',
    rosterBody: [
      'Der Club, über eine Konsolen-Seite: die Aufstellung für heute Abend in einer Minute, die Woche in wenigen. Jede Frau kann ihre Zeiten auch selbst aktuell halten. Die Website zeigt nur, was der Dienstplan sagt — ein Tag ohne Eintrag heisst «Dienstplan folgt», nie eine Vermutung.',
    ],
    launch: 'Start, Schritt für Schritt',
    launchBody: [
      '1. Ein 20-minütiger Rundgang durch diese Vorschau, gemeinsam.',
      '2. Der Club bestätigt seine Fakten: Öffnungszeiten, Preise, Eintritt, Fotos der Standorte.',
      '3. Jede Frau übernimmt ihren Profilentwurf, bearbeitet ihn und gibt ihn frei — oder löscht ihn.',
      '4. Die Website geht unter der eigenen Domain des Clubs live, mit dem echten Dienstplan.',
    ],
    supply: 'Was der Club liefert',
    supplyBody: [
      'Bestätigte Öffnungszeiten und Preise (inklusive Eintritt), Fotos der Standorte, die er zeigen darf, und eine Person, die den Dienstplan aktuell hält. Nichts über die Frauen wird allein aus Clubunterlagen veröffentlicht — jedes Profil gibt sie selbst frei.',
    ],
    objections: 'Die üblichen Fragen',
    objectionsBody: [
      ['«Unsere Frauen wollen keine Profile.»', 'Dann erscheinen keine. Ein Profil existiert nur, wenn die Frau es selbst freigegeben hat, und sie kann es jederzeit pausieren oder entfernen.'],
      ['«Wir haben schon eine Website.»', 'Behalten Sie sie, bis diese sich ihren Platz verdient: klarere Preise, ein Dienstplan, der mit sich übereinstimmt, und der Guide, den Ihre Konkurrenz nicht kopieren kann.'],
      ['«Wem gehört der Inhalt?»', 'Die Frauen besitzen ihre Profile; der Club besitzt seine eigenen Inhalte. f-ck.co betreibt die Infrastruktur und nimmt keinen Anteil.'],
    ] as [string, string][],
    cta: '20-minütigen Rundgang buchen',
    ctaPending: 'Die Rundgang-Buchung öffnet, sobald f-ck.co den Kontakt für diese Vorschau bestätigt.',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  if (!isClubMode() || !isPitchSite(requireClubConfig())) return {};
  const locale = await clubLocale();
  return { title: clubStrings(locale).forTheHouse };
}

export default async function ForTheHousePage() {
  clubOnly();
  const config = requireClubConfig();
  if (!isPitchSite(config)) notFound();
  const locale = await clubLocale();
  const w = locale.startsWith('de') ? WORDS.de : WORDS.en;
  const owner = config.ownerContact && /^(mailto:|https:)/.test(config.ownerContact) && !isPlaceholderText(config.ownerContact) ? config.ownerContact : null;
  const sections: [string, string, string[]][] = [
    ['club-gets', w.clubGets, w.clubGetsBody],
    ['workers-get', w.workersGet, w.workersGetBody],
    ['guests-get', w.guestsGet, w.guestsGetBody],
    ['cost', w.cost, w.costBody],
    ['roster', w.roster, w.rosterBody],
    ['launch', w.launch, w.launchBody],
    ['supply', w.supply, w.supplyBody],
  ];
  return (
    <PageTransition>
      <main className="page-width max-w-[calc(48rem+2*var(--gutter))] pt-10 pb-16 md:pt-16">
        <h1 className="font-display text-display text-balance">{w.title}</h1>
        <p className="mt-4 max-w-prose text-lead text-pretty text-muted-foreground">{fill(w.lead, { club: config.name })}</p>
        <div className="mt-12 grid gap-12">
          {sections.map(([id, title, body]) => (
            <section key={id} aria-labelledby={`fth-${id}`}>
              <h2 id={`fth-${id}`} className="font-display text-heading">
                {title}
              </h2>
              <div className="mt-4 grid max-w-prose gap-3 text-body text-foreground/85">
                {body.map(line => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </section>
          ))}
          <section aria-labelledby="fth-objections">
            <h2 id="fth-objections" className="font-display text-heading">
              {w.objections}
            </h2>
            <dl className="mt-4 grid max-w-prose gap-5">
              {w.objectionsBody.map(([q, a]) => (
                <div key={q}>
                  <dt className="text-body font-semibold">{q}</dt>
                  <dd className="mt-1 text-body text-foreground/85">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-label={owner ? w.cta : undefined} className="border-t border-rule pt-8">
            {owner ? (
              <a href={owner} className="inline-flex min-h-12 items-center rounded-pill bg-primary px-6 text-ui font-semibold text-primary-foreground">
                {w.cta}
              </a>
            ) : (
              <p className="text-ui text-muted-foreground">{w.ctaPending}</p>
            )}
          </section>
        </div>
      </main>
    </PageTransition>
  );
}
