// The consent text version in force for this club's profiles. The public reader (lib/club-site/admin/visibility.ts)
// shows a profile with a signed consent only when it was signed under this version; raise it when the text changes.
// The text itself, and the app where she signs it, belong to the club's console (not part of this site yet).
export const ANGELS_CONSENT_VERSION = 'six-angels-2026-12-02.1';

export const consentVersionFor = (_clubId: string): string => ANGELS_CONSENT_VERSION;
