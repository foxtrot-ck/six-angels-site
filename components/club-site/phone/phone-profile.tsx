/* eslint-disable @next/next/no-img-element -- her photos come from the gated media routes; the optimizer would cache them */
// Her page on a phone (below 900px), in the layout her club chose (lib/club-site/phone-layout.ts), or, while the club is
// still choosing, in the one picked in the menu (layout-switch.tsx):
//
//   sheet   she fills the screen and never leaves it; one sheet rests low and grows over her (after Stay)
//   tabs    she stands on the middle screen under a floating tab bar; her profile is a swipe to one side and Write a
//           swipe to the other, and on those she has slid only partway (bar and slide after Beamline); `raised` makes her
//           screen a sheet lying over the other two
//
// Both are built from the same seven parts and differ only in the outer shell:
//
//   figure stage      figure-stage.tsx     her figure on a lit floor, a contact shadow, a faint reflection (after Volt)
//   looks             looks.tsx            up to six looks that step like stories, a bar per look
//   cover             looks.tsx            hides every look change
//   content blocks    blocks.tsx           About, Offers, Limits, Visit, House, fed by her profile
//   section scroll    section-scroll.tsx   her page as one scroll under a head that stays (sheet and profile screen)
//   contact actions   contact-actions.tsx  Write and Call, and one line on cost
//   open from roster  open-from-roster.tsx her page opens as a circle from the card that was tapped (after Kino)
//
// A new profile feature goes into a shared part once and is placed in both shells in the same change; a feature that
// exists in one layout only does not ship. Her photo album (controls.tsx) is placed in both.
//
// Who chooses what: the club chooses the layout and nothing else here. Her looks, their order and her last look are
// `p.looks`, from her profile; with one look there are no bars and no cover. A server component; the
// moving parts are small client islands.
import type { CSSProperties, ReactNode } from 'react';
import type { PhoneChoice } from '@/lib/club-site/phone-layout';
import type { EveningProfile } from '../evening/evening-page';
import { Silhouette } from '@/components/club-site/evening/silhouettes';
import type { EveningWords } from '../evening/words';
import { AboutBlock, FactPills, HouseBlock, LimitsBlock, OffersBlock, VisitBlock, type BlockId, type BlockProps } from './blocks';
import { ContactActions } from './contact-actions';
import { AlbumButton } from './controls';
import { FigureStage } from './figure-stage';
import { LookBars, LookCover, LookMade, LookTaps } from './looks';
import { Arrived, RosterBack } from './open-from-roster';
import { LayoutShell, PhoneRoot } from './phone-state';
import { SectionScroll } from './section-scroll';
import { SheetShell } from './sheet-shell';
import { MAX_LOOKS } from '@/clubs/six-angels/looks';
import { TabsShell } from './tabs-shell';
import type { PhoneWords } from './words';
import { StudioRoom } from '../studio-room';
import c from './phone.module.css';

/** which of her looks each section of the sheet shows, counted from 0 */
const SECTION_LOOK: Record<BlockId, number> = { about: 1, offers: 2, limits: 2, visit: 2, house: 3 };

export function PhoneProfile({ p: given, w, pw, start, switchable = false, back = '/women' }: {
  p: EveningProfile;
  w: EveningWords;
  pw: PhoneWords;
  /** the layout her page opens in */
  start: PhoneChoice;
  /** the pitch's switch between the layouts is in the menu */
  switchable?: boolean;
  back?: string;
}) {
  const p = { ...given, looks: given.looks.slice(0, MAX_LOOKS) };
  const blocks: BlockProps = { p, w, pw };
  const placeholder = p.looks.some(l => l.src || l.clip) ? undefined : w.figure;
  const last = p.looks.length - 1;
  const status = p.status && (
    <p className={c.status}>
      {p.today !== false && <span className={c.live} aria-hidden />}
      {p.status}
    </p>
  );
  const name = (
    <>
      {p.name}
      {p.age ? <span>, {p.age}</span> : null}
    </>
  );
  const where = [p.brief?.from, p.house ? w.house(p.house.town) : null].filter(Boolean).join(' · ');
  const album = (
    <div className={c.albumSlot}>
      <AlbumButton photos={p.photos} label={String(p.photos.length)} labels={{ ...w.photos, gallery: w.photos.gallery(p.name) }} />
    </div>
  );
  const stage = (
    <div className={c.stage}>
      <p className={c.backName} style={{ '--chars': Math.max(3, p.name.length) } as CSSProperties} aria-hidden>
        {p.name}
      </p>
      <FigureStage looks={p.looks} name={p.name} label={placeholder} switchable={switchable} />
    </div>
  );
  // on the right of this row stands the menu's button, which belongs to the site (angels/app-shell.tsx)
  const top = (
    <header className={c.top}>
      <RosterBack href={back} className={`${c.glass} ${c.round}`} label={pw.back}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      </RosterBack>
    </header>
  );
  // her page in order, the same in every layout; a section she has nothing for is left out
  const sections: { id: BlockId; title: string; node: ReactNode }[] = [
    {
      id: 'about' as const,
      title: pw.sections.about,
      node: (
        <>
          <div className={c.who}>
            {where && <p className={c.where}>{where}</p>}
            <FactPills p={p} label={pw.sections.about} />
          </div>
          <AboutBlock {...blocks} />
        </>
      ),
    },
    // what she offers and her limits answer one question, so they share a section and a label: one place to look, and
    // one label fewer in a row that has to fit a phone
    {
      id: 'offers' as const,
      title: p.offers.all.length > 0 ? `${pw.sections.offers} · ${pw.sections.limits}` : pw.sections.limits,
      node: (
        <>
          <OffersBlock {...blocks} heading />
          <LimitsBlock {...blocks} heading />
        </>
      ),
    },
    { id: 'visit' as const, title: pw.sections.visit, node: <VisitBlock {...blocks} heading /> },
    { id: 'house' as const, title: pw.sections.house, node: <HouseBlock {...blocks} heading /> },
  ].filter(s => (s.id === 'visit' ? p.questions.length > 0 : true));
  const portrait = p.photos.find(ph => !ph.video);
  const face = (
    <div className={c.face} aria-hidden>
      {portrait ? <img src={portrait.src} alt="" loading="lazy" decoding="async" /> : p.looks[0]?.src ? <img src={p.looks[0].src} alt="" loading="lazy" decoding="async" /> : <Silhouette look={p.looks[0]?.silhouette ?? 'dress'} />}
    </div>
  );

  return (
    <PhoneRoot looks={p.looks.length} start={start} switchable={switchable} className={c.root}>
      <Arrived />
      <StudioRoom />
      <div className={c.frame}>
        {stage}
        <LayoutShell
          tabs={
            <TabsShell
              label={pw.tabs.nav}
              tabs={[pw.tabs.profile, p.name, pw.tabs.write]}
              her={
                <>
                  <LookTaps label={pw.looks} />
                  <LookCover />
                  <LookBars looks={p.looks} />
                  <div className={c.nameplate}>
                    <h1>{name}</h1>
                    {status}
                    <LookMade looks={p.looks} />
                  </div>
                  {album}
                </>
              }
              profile={
                <div className={c.side}>
                  <SectionScroll
                    label={pw.sectionsNav}
                    sections={sections.filter(s => s.id !== 'visit')}
                    head={
                      // no portrait here: she stands beside this screen, and her name needs the room
                      <div className={c.sideHead}>
                        <div className={c.whoName}>
                          <h2>{name}</h2>
                          {status}
                        </div>
                        <ContactActions p={p} w={w} pw={pw} shape="icons" />
                      </div>
                    }
                  />
                </div>
              }
              write={
                <div className={c.scroll}>
                  <div className={c.strip}>
                    {face}
                    <div>
                      <h2>{pw.see(p.name)}</h2>
                      {status}
                    </div>
                  </div>
                  <ContactActions p={p} w={w} pw={pw} shape="stack" />
                  <VisitBlock {...blocks} />
                </div>
              }
            />
          }
          sheet={
            <>
              <LookTaps label={pw.looks} swipe />
              <LookCover />
              <LookBars looks={p.looks} />
              <LookMade looks={p.looks} />
              {album}
              <SheetShell
                label={`${p.name}: ${pw.herPage}`}
                words={{ close: pw.closePage, grab: pw.grab, sections: pw.sectionsNav, open: pw.herPage }}
                name={name}
                status={status}
                // sections drive her look: About her second, Offers, Limits and Visit her third, House her fourth
                sections={sections.map(s => ({ ...s, look: Math.min(SECTION_LOOK[s.id], last) }))}
                actions={<ContactActions p={p} w={w} pw={pw} shape="row" />}
                switchable={switchable}
              />
            </>
          }
        />
        {top}
      </div>
    </PhoneRoot>
  );
}
