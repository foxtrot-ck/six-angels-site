'use client';

// The guide's own small state, shared by its client islands (the quizzes, the index, the score, the country switch):
// the answer picked per question and the country shown. Kept in this browser's localStorage (wrapped: private
// windows and blocked storage simply start empty) and never sent anywhere. The server renders the empty state; the
// stored one arrives right after hydration.
import { useSyncExternalStore } from 'react';
import { KEEPS } from '@/clubs/six-angels/names';
import type { Picks } from '@/lib/guide/quiz-score';

export type GuideCountry = 'ch' | 'de' | 'at';

interface State {
  picks: Picks;
  country: GuideCountry;
}

const KEY = KEEPS.guide;
const SERVER: State = { picks: {}, country: 'ch' };
let state: State = SERVER;
/** the choices storage refused, the last one per question (null: taken back) and the country: made again on whatever
 *  it holds, until a write works */
const unsavedPicks = new Map<string, string | null>();
let unsavedCountry: GuideCountry | null = null;
const listeners = new Set<() => void>();

/** a stored state; throws when it is garbled */
function parse(raw: string | null): { picks: Record<string, string>; country: GuideCountry } {
  const parsed = (JSON.parse(raw ?? '{}') ?? {}) as Partial<State>;
  const picks: Record<string, string> = {};
  if (parsed.picks && typeof parsed.picks === 'object') for (const [k, v] of Object.entries(parsed.picks)) if (typeof v === 'string') picks[k] = v;
  return { picks, country: parsed.country === 'de' || parsed.country === 'at' ? parsed.country : 'ch' };
}

function load() {
  try {
    const stored = parse(window.localStorage.getItem(KEY));
    const { picks } = stored;
    for (const [id, option] of unsavedPicks) {
      if (option === null) delete picks[id];
      else picks[id] = option;
    }
    state = { picks, country: unsavedCountry ?? stored.country };
  } catch {
    // storage blocked or garbled: keep what the page has
  }
}

function forgetUnsaved() {
  unsavedPicks.clear();
  unsavedCountry = null;
}

/** changes the state as it is stored now, so that an answer given in another tab stays */
function set(change: (now: State) => State) {
  load();
  const before = state;
  state = change(before);
  for (const id of new Set([...Object.keys(before.picks), ...Object.keys(state.picks)])) if (before.picks[id] !== state.picks[id]) unsavedPicks.set(id, state.picks[id] ?? null);
  if (before.country !== state.country) unsavedCountry = state.country;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    forgetUnsaved();
  } catch {
    // storage blocked: the answers live as long as the page
  }
  for (const l of listeners) l();
}

/** what another tab has just changed is the later choice */
function giveWay(event: StorageEvent) {
  try {
    const before = parse(event.oldValue);
    const after = parse(event.newValue);
    for (const id of [...unsavedPicks.keys()]) if (before.picks[id] !== after.picks[id]) unsavedPicks.delete(id);
    if (before.country !== after.country) unsavedCountry = null;
  } catch {
    // garbled: nothing to compare
  }
}

function onStorage(event: StorageEvent) {
  // a null key: the whole storage was cleared
  if (event.key !== KEY && event.key !== null) return;
  if (event.key === null) forgetUnsaved();
  else giveWay(event);
  load();
  for (const l of listeners) l();
}

export function subscribeGuide(listener: () => void) {
  if (!listeners.size) {
    load();
    window.addEventListener('storage', onStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener('storage', onStorage);
  };
}

export const guideNow = () => state;
const serverSnapshot = () => SERVER;

export function useGuideState(): State {
  return useSyncExternalStore(subscribeGuide, guideNow, serverSnapshot);
}

export function pick(questionId: string, optionId: string) {
  set(now => ({ ...now, picks: { ...now.picks, [questionId]: optionId } }));
}

export function clearPicks(questionIds?: readonly string[]) {
  set(now => {
    if (!questionIds) return { ...now, picks: {} };
    const picks = { ...now.picks };
    for (const id of questionIds) delete picks[id];
    return { ...now, picks };
  });
}

export function setCountry(country: GuideCountry) {
  set(now => ({ ...now, country }));
}
