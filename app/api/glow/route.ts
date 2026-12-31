// A visitor's question to Glow (/glow, lib/club-site/glow.ts). Behind the site's password like every page (proxy.ts).
// Answers with the cards to show; the question is neither kept nor logged.
import { after } from 'next/server';
import { rowWomen, type RowWoman } from '@/components/club-site/angels/women-row-data';
import { askGlow, glowKey, MAX_QUESTION, type GlowAnswer } from '@/lib/club-site/glow';
import { tellOperator } from '@/lib/club-site/glow-errors';
import { clubSiteConfig, isClubMode } from '@/lib/club-site/mode';
import { clubPageData, orderGirls } from '@/lib/club-site/page-data';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export type GlowReply = { kind: 'women'; today: boolean; women: (RowWoman & { why: string; lacks: string[] })[] } | { kind: 'write'; women: RowWoman[] } | Exclude<GlowAnswer, { kind: 'women' | 'write' | 'failed' }> | { kind: 'busy' } | { kind: 'failed'; /** its name on the operator's list */ report?: string };

/** questions this server passes on in ten minutes: the pitch has one password and one key, and the key costs money */
const MOST = 40;
const WINDOW_MS = 600_000;
let asked: number[] = [];

const reply = (body: GlowReply, status = 200) => Response.json(body, { status });

/** nothing came: on the operator's list, without the question */
function failed(code: string): Response {
  const key = `visit:${crypto.randomUUID()}`;
  after(() => tellOperator({ key, kind: 'answer', code }));
  return reply({ kind: 'failed', report: key }, 503);
}

export async function POST(request: Request): Promise<Response> {
  if (!isClubMode() || clubSiteConfig()?.clubPage !== 'angels') return Response.json({ error: 'not_found' }, { status: 404 });
  if (!glowKey()) return reply({ kind: 'failed' }, 503);
  const body = (await request.json().catch(() => null)) as { question?: unknown } | null;
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > MAX_QUESTION) return Response.json({ error: 'bad_request' }, { status: 400 });
  const now = Date.now();
  asked = asked.filter(t => now - t < WINDOW_MS);
  if (asked.length >= MOST) return reply({ kind: 'busy' }, 429);
  asked.push(now);

  const data = await clubPageData().catch((e: unknown) => {
    console.error(`[glow] the women could not be loaded: ${e instanceof Error ? e.name : 'error'}`);
    return null;
  });
  if (!data) return failed('PROFILES_FAILED');
  const { today, rest } = orderGirls(data.girls);
  const cards = new Map(rowWomen(data, [...today, ...rest]).map(w => [w.id, w]));
  const towns = new Map([...cards.values()].flatMap(w => (w.house ? [[w.id, w.house.town] as const] : [])));
  const answer = await askGlow(question, [...today, ...rest], data.locale, towns);
  if (answer.kind === 'failed') return failed('NO_ANSWER');
  if (answer.kind === 'write') return reply({ kind: 'write', women: answer.ids.map(id => cards.get(id)!) });
  if (answer.kind !== 'women') return reply(answer);
  return reply({ kind: 'women', today: answer.today, women: answer.picks.map(p => ({ ...cards.get(p.id)!, why: p.why, lacks: p.lacks })) });
}
