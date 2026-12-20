// The guide quiz's scoring, as pure functions: the same rules as Club Maxim's quiz (components/guide/guide-quiz.tsx:
// count the answered, count the right ones, and once all are answered the verdict is "all" for a clean sweep, "most"
// from 60 % right, else "few"). Used by f-ck.co's guide (components/company/guide), and tested in
// tests/company-guide.test.ts. Picks are the chosen option per question id.

export type Picks = Readonly<Record<string, string | undefined>>;

export interface Scorable {
  id: string;
  options: readonly { id: string; correct: boolean }[];
}

export interface Score {
  total: number;
  done: number;
  right: number;
  /** every question answered */
  complete: boolean;
  /** set once complete */
  verdict: 'all' | 'most' | 'few' | null;
}

export const isRight = (q: Scorable, pick: string | undefined): boolean => pick !== undefined && q.options.some(o => o.id === pick && o.correct);

export function scoreOf(questions: readonly Scorable[], picks: Picks): Score {
  const answered = questions.filter(q => q.options.some(o => o.id === picks[q.id]));
  const right = answered.filter(q => isRight(q, picks[q.id])).length;
  const complete = questions.length > 0 && answered.length === questions.length;
  const verdict = !complete ? null : right === questions.length ? 'all' : right >= questions.length * 0.6 ? 'most' : 'few';
  return { total: questions.length, done: answered.length, right, complete, verdict };
}

/** "{right} of {done} right" → "3 of 4 right" */
export const fill = (text: string, vars: Record<string, string | number>): string => text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
