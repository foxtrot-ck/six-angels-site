// When Glow for visitors fails, the operator hears of it: the gateway keeps a list ("Glow errors" in its console;
// directory, gateway/README.md). What is sent: a random name for the failure, its kind, a code, and the message a visitor
// adds. Never the question. The same file in all four sites with /glow.
import 'server-only';

export const REPORT_NOTE_MAX = 500;
const KINDS = ['answer', 'connection', 'reported'] as const;
/** answer: none came; connection: the browser got no reply from this site; reported: the visitor says it was wrong */
export type ReportKind = (typeof KINDS)[number];
export interface GlowErrorReport { key: string; kind: ReportKind; code?: string; note?: string }

type Env = Record<string, string | undefined>;
const target = (env: Env) => {
  const url = env.GATEWAY_URL?.trim(), token = env.DIRECTORY_TOKEN?.trim();
  return url && token ? { url: `${url.replace(/\/+$/, '')}/api/v1/directory/glow-errors`, token } : null;
};

/** without a gateway nobody would read a report: then the page offers none */
export const canReport = (env: Env = process.env): boolean => !!target(env);

/** what a browser sent, or null */
export function readReport(body: unknown): GlowErrorReport | null {
  const { key, kind, note } = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const text = typeof note === 'string' ? note.trim() : '';
  if (typeof key !== 'string' || !/^visit:[0-9a-f-]{36}$/.test(key) || !KINDS.includes(kind as ReportKind)) return null;
  return { key, kind: kind as ReportKind, ...(text ? { note: text.slice(0, REPORT_NOTE_MAX) } : {}) };
}

/** true once it is on the operator's list; never throws. The same key again is the same failure, and adds the message */
export async function tellOperator(report: GlowErrorReport, env: Env = process.env, send: typeof fetch = fetch): Promise<boolean> {
  const to = target(env);
  if (!to) return false;
  try {
    const r = await send(to.url, { method: 'POST', headers: { Authorization: `Bearer ${to.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(report), cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!r.ok) console.warn(`[glow] the gateway answered ${r.status} to an error report`);
    void r.body?.cancel().catch(() => {});
    return r.ok;
  } catch (e) {
    console.warn(`[glow] an error report did not reach the gateway: ${e instanceof Error ? e.name : 'error'}`);
    return false;
  }
}
