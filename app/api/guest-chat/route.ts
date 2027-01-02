// Guest chat: a visitor writes to the club from the chat button, without an account. The browser talks only to this
// route; the kit passes it to the gateway with this site's token (packages/lubekit/src/guest-chat.ts). Behind the
// site's password like every page (proxy.ts). The club answers in its console on the gateway.
import { guestChat } from '@/lib/club-site/gateway';

export const dynamic = 'force-dynamic';
/** translating an answer can take a while (the kit waits 45 seconds) */
export const maxDuration = 60;

const handler = (request: Request): Response | Promise<Response> => guestChat()?.(request) ?? Response.json({ error: 'not_found' }, { status: 404 });

export { handler as GET, handler as POST, handler as DELETE };
