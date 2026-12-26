// Her page as a flight (fly-profile.tsx): the scenes one flies through, from the same data as her page itself
// (evening/from-club.ts). Every scene is a picture, a text, or one beside the other; a part she has not filled in makes no
// scene. A long text or list is dealt out over several scenes, since a scene cannot scroll. Pure.
import type { EveningProfile } from '../evening/evening-page';
import type { EveningPhoto } from '../evening/evening-parts';
import type { StageLook } from '../evening/evening-stage';
import type { EveningWords } from '../evening/words';

/** the distance between two scenes */
export const SCENE = 10;
/** what a scene's text has room for on a phone */
const LETTERS = 300;

export type FlyText =
  | { kind: 'words'; title?: string; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'facts'; title: string; facts: { k: string; v: string }[] }
  | { kind: 'list'; title: string; items: string[] }
  | { kind: 'visit'; title?: string; days: string[]; text?: string; link?: { href: string; label: string } };

export type FlyPicture = { kind: 'photo'; photo: EveningPhoto } | { kind: 'look'; src: string; aiLabel?: string };

export interface FlyScene {
  text?: FlyText;
  picture?: FlyPicture;
}

/** in groups that each fit a scene; a single part that is longer stands alone */
export function deal(parts: readonly string[], room = LETTERS): string[][] {
  const out: string[][] = [];
  let length = 0;
  for (const part of parts) {
    if (!out.length || length + part.length > room) {
      out.push([]);
      length = 0;
    }
    out.at(-1)!.push(part);
    length += part.length + 3;
  }
  return out;
}

const sentences = (text: string) => (text.match(/[^.!?…]+(?:[.!?…]+["”’»]?|$)/g) ?? [text]).map(t => t.trim()).filter(Boolean);

export function flyTexts(p: EveningProfile, w: EveningWords, about: string): FlyText[] {
  const out: FlyText[] = [];
  const said = p.intro.flatMap(t => deal(sentences(t)).map(g => g.join(' ')));
  if (p.lead && !said.length) said.push('');
  said.forEach((text, i) => out.push({ kind: 'words', title: i ? undefined : p.lead, text }));
  if (p.facts.length) out.push({ kind: 'facts', title: about, facts: p.facts });
  for (const items of deal(p.offers.all.map(o => (o.note ? `${o.label} (${o.note})` : o.label)))) out.push({ kind: 'list', title: w.offers.title, items });
  if (p.quote) out.push({ kind: 'quote', text: p.quote });
  for (const items of deal([...(p.limits.condom ? [w.limits.condom] : []), ...p.limits.not.map(w.limits.not)])) out.push({ kind: 'list', title: w.limits.title, items });
  if (p.week.length || p.house) out.push({ kind: 'visit', title: p.week.length ? w.week : p.house && w.house(p.house.town), days: p.week, text: p.house && w.houseText, link: p.house && { href: p.house.href, label: w.houseLink } });
  return out;
}

/** her photos and clips, with the looks she has not opened in between them */
export function flyPictures(photos: readonly EveningPhoto[], looks: readonly StageLook[]): FlyPicture[] {
  const out: FlyPicture[] = [];
  const worn = looks.flatMap(l => (l.src ? [{ kind: 'look' as const, src: l.src, aiLabel: l.aiLabel }] : []));
  for (let i = 0; i < Math.max(photos.length, worn.length); i++) {
    if (photos[i]) out.push({ kind: 'photo', photo: photos[i]! });
    if (worn[i]) out.push(worn[i]!);
  }
  return out;
}

export const flyScenes = (texts: readonly FlyText[], pictures: readonly FlyPicture[]): FlyScene[] =>
  Array.from({ length: Math.max(texts.length, pictures.length) }, (_, i) => ({ text: texts[i], picture: pictures[i] }));
