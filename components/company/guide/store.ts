'use client';

// The guide's own small state, shared by its client islands (the quizzes, the index, the score, the country switch):
// the answer picked per question and the country shown. Kept in this browser's localStorage (wrapped: private
// windows and blocked storage simply start empty) and never sent anywhere. The server renders the empty state; the
// stored one arrives right after hydration.
import { useSyncExternalStore } from 'react';
import type { Picks } from '@/lib/guide/quiz-score';

export type GuideCountry = 'ch' | 'de' | 'at';

interface State {
  picks: Picks;
  country: GuideCountry;
}

const KEY = 'fckco-guide:v1';
const SERVER: State = { picks: {}, country: 'ch' };
let state: State = SERVER;
/** the changes storage refused, in order: made again on whatever it holds, until a write works */
let unsaved: ((now: State) => State)[] = [];
const listeners = new Set<() => void>();

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = JSON.parse(raw ?? '{}') as Partial<State>;
    const picks: Record<string, string> = {};
    if (parsed.picks && typeof parsed.picks === 'object') for (const [k, v] of Object.entries(parsed.picks)) if (typeof v === 'string') picks[k] = v;
    const country = parsed.country === 'de' || parsed.country === 'at' ? parsed.country : 'ch';
    state = unsaved.reduce<State>((now, change) => change(now), { picks, country });
  } catch {
    // storage blocked or garbled: keep what the page has
  }
}

/** changes the state as it is stored now, so that an answer given in another tab stays */
function set(change: (now: State) => State) {
  load();
  state = change(state);
  unsaved.push(change);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    unsaved = [];
  } catch {
    // storage blocked: the answers live as long as the page
  }
  for (const l of listeners) l();
}

function onStorage(event: StorageEvent) {
  // a null key: the whole storage was cleared
  if (event.key !== KEY && event.key !== null) return;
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
