// Environment of the directory node (README "Environment").

export type ProfileSource = 'gateway' | 'content';

export const profileSource = (): ProfileSource => (process.env.PROFILE_SOURCE === 'gateway' ? 'gateway' : 'content');

/** the id this directory is registered under on the gateway */
export const directoryId = (): string => process.env.DIRECTORY_ID || 'dir_fckco';

export const gatewayUrl = (): string | null => process.env.GATEWAY_URL?.replace(/\/+$/, '') || null;

export const directoryToken = (): string | null => process.env.DIRECTORY_TOKEN || null;

export const webhookSecret = (): string | null => process.env.DIRECTORY_WEBHOOK_SECRET || null;

/** cache tag of everything read from the gateway; the webhook purges it */
export const PROFILES_TAG = 'gateway-profiles';
