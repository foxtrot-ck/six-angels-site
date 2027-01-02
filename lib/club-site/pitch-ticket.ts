// The way in from the club's pitch (f-ck.app/pitch/…, foxtrot-ck/directory lib/pitch.ts): whoever has read the pitch's
// password gets a ticket that is good for half a day, and does not have to type a second one here. The pitch shows this
// site in a frame, so f-ck.app and f-ck.co, the same company site, are also the only places that may do so (next.config.ts).
//
//   /from-pitch?ticket=<expiry ms>.<signature>   the same signed expiry as the session cookie (./session.ts), keyed by
//                                                PITCH_TICKET_SECRET, which both deployments have
//
// Without that setting the address is nothing special, and only the password opens the site.
import { makeSessionCookie, type SessionKeys, verifySessionCookie } from './session';

export const FROM_PITCH = '/from-pitch';
export const PITCH_ORIGINS = ['https://f-ck.app', 'https://f-ck.co'];

/** the session cookie for a good ticket, else null */
export async function sessionForTicket(ticket: string | null, keys: SessionKeys, secret = process.env.PITCH_TICKET_SECRET, now = Date.now()): Promise<string | null> {
  if (!secret || !(await verifySessionCookie(ticket, { club: 'pitch-ticket', password: secret, secret }, now))) return null;
  return makeSessionCookie(keys, now);
}
