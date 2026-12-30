// "Report a profile" on a club's site: a mail to the club's own address, the one in its imprint (config `operator`), with
// the woman and her page already in it. The visitor's own mail program sends it; nothing goes through this site.
// TODO(owner): where reports go in the end (Matthew, 2026-12-30: the menu and the row; the address is still open).

/** `label`: "Report a profile" in the page's language; `path`: her page on this site ("/women/<slug>") */
export function reportMail(email: string, label: string, about: { name?: string; path?: string } = {}): string {
  const subject = about.name ? `${label}: ${about.name}` : label;
  const q = [`subject=${encodeURIComponent(subject)}`, about.path && `body=${encodeURIComponent(`${about.path}\n\n`)}`].filter(Boolean);
  return `mailto:${email}?${q.join('&')}`;
}

/** what the menu and the row need to build it; null for a club without an address of its own */
export interface ReportTo {
  email: string;
  label: string;
}
