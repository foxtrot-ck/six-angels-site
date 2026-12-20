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
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<State>;
    const picks: Record<string, string> = {};
    if (parsed.picks && typeof parsed.picks === 'object') for (const [k, v] of Object.entries(parsed.picks)) if (typeof v === 'string') picks[k] = v;
    const country = parsed.country === 'de' || parsed.country === 'at' ? parsed.country : 'ch';
    state = { picks, country };
  } catch {
    // storage blocked or garbled: start empty
  }
}

function set(next: State) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage blocked: the answers live as long as the page
  }
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const snapshot = () => state;
const serverSnapshot = () => SERVER;

export function useGuideState(): State {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

export function pick(questionId: string, optionId: string) {
  set({ ...state, picks: { ...state.picks, [questionId]: optionId } });
}

export function clearPicks(questionIds?: readonly string[]) {
  if (!questionIds) return set({ ...state, picks: {} });
  const picks = { ...state.picks };
  for (const id of questionIds) delete picks[id];
  set({ ...state, picks });
}

export function setCountry(country: GuideCountry) {
  set({ ...state, country });
}
