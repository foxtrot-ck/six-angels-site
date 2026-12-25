// Which version of the site a page is, and when an installed app has to load again to get the newest one.
//
// An app on the home screen has no reload button, and a phone keeps it in memory for days: opening it shows the page
// that was there before, without asking the server. Tapping around does not help either: Vercel's skew protection sends
// the taps of an open page to the deployment that page came from. Only a full page load gets the newest one. So the app
// asks which version is live (app/api/version; a plain fetch is not tied to the old deployment) and loads itself again
// (components/club-site/install/fresh-app.tsx).

/** this deployment, or null where there is none (a local server): then nothing is ever asked */
export const siteVersion = (): string | null => process.env.VERCEL_DEPLOYMENT_ID?.trim() || null;

/** while someone moves around in the app, it asks at most this often; coming back to it always asks */
export const ASK_AGAIN_MS = 5 * 60 * 1000;
/** sessionStorage: the version the app has last loaded itself again for. Once each, so it can never go round in circles */
export const LOADED_FOR_KEY = 'club-loaded-for';

/** whether a page of version `mine` should load again, now that `live` is what the server answered */
export const isOutdated = (mine: string, live: unknown, loadedFor: string | null): live is string => typeof live === 'string' && live !== '' && live !== mine && live !== loadedFor;
