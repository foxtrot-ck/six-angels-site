// How a woman's page is laid out on a phone: the club's one choice (clubs/<id>/config.ts `phoneProfile`, or the pitch
// settings). Pure: next.config.ts, the settings and the tests import it.
//
//   sheet   she fills the screen; one sheet rests low and grows over her (components/club-site/phone/sheet-shell.tsx)
//   tabs    she stands on the middle screen; her profile is one swipe to one side, Write one swipe to the other
//           (components/club-site/phone/tabs-shell.tsx)
//
// The club chooses this and nothing else about her page. Which looks she shows, their order and whether they change are
// hers (her profile). No club setting reaches those.

export const PHONE_LAYOUTS = ['sheet', 'tabs'] as const;
export type PhoneLayout = (typeof PHONE_LAYOUTS)[number];
export const DEFAULT_PHONE_LAYOUT: PhoneLayout = 'sheet';

/** the layouts as the pitch's switch in the menu offers them (components/club-site/phone/layout-switch.tsx): Tabs comes
 *  in two versions, `flat` (three screens side by side) and `raised` (her screen is a sheet lying over the other two) */
export const PHONE_CHOICES = ['sheet', 'flat', 'raised'] as const;
export type PhoneChoice = (typeof PHONE_CHOICES)[number];
/** where the switch keeps the visitor's pick */
export const PHONE_CHOICE_COOKIE = 'pitch-phone-layout';

export const isPhoneChoice = (value: unknown): value is PhoneChoice => typeof value === 'string' && (PHONE_CHOICES as readonly string[]).includes(value);

export const phoneChoice = (layout: PhoneLayout, raised = false): PhoneChoice => (layout === 'sheet' ? 'sheet' : raised ? 'raised' : 'flat');

/** the phone layouts apply below this width; from here up it is the desktop stage, whatever the club chose */
export const PHONE_BREAKPOINT_PX = 900;

export const isPhoneLayout = (value: unknown): value is PhoneLayout => typeof value === 'string' && (PHONE_LAYOUTS as readonly string[]).includes(value);

/** the layout a value stands for; an unknown or missing value is Sheet, said once through `warn` */
export function phoneLayout(value: unknown, warn?: (message: string) => void, club = 'this club'): PhoneLayout {
  if (isPhoneLayout(value)) return value;
  warn?.(
    value === undefined || value === null || value === ''
      ? `phoneProfile is not set for ${club}; her page on phones uses "${DEFAULT_PHONE_LAYOUT}".`
      : `phoneProfile=${JSON.stringify(value)} for ${club} is not a phone layout (${PHONE_LAYOUTS.join(', ')}); using "${DEFAULT_PHONE_LAYOUT}".`,
  );
  return DEFAULT_PHONE_LAYOUT;
}
