// The dating flavour's labels of the profile parts (twin/README.md), in place of lib/directory/profile-labels.ts. The site hands
// every part its labels in the page's language; these are only the parts' own fallback, which is in the browser's code.
import type { ProfileLabels } from '@f-ck/lubekit/profile-labels';

export type { CardLabels, ProfileLabels } from '@f-ck/lubekit/profile-labels';

const LABELS = {
  age: 'Age', gender: 'Gender', pronouns: 'Pronouns', languages: 'Languages', nationality: 'Nationality', alsoWorksAs: 'Also goes by',
  attrs: { height: 'Height', hair_color: 'Hair', hair_length: 'Hair length', eye_color: 'Eyes', body_type: 'Build' },
  levelCase: 'lower', glance: 'At a glance', keyFacts: 'Key facts', availableNow: 'Free now', aboutTitle: 'About {name}', style: 'Style',
  readMore: 'Read more', showLess: 'Show less',
  servicesTitle: 'Likes', servicesIntro: 'In no particular order.', showAllServices: 'Show all {n}', servicesDescription: 'What {name} likes.',
  boundariesTitle: 'Not my thing', boundariesIntro: 'No hard feelings.', hardLimits: 'Not my thing',
  nav: { about: 'About', services: 'Likes', boundaries: 'Not my thing' }, sectionsOf: 'Sections of {name}’s profile',
  openPhoto: 'Open photo {i} of {n}', photoOf: 'Photo {i} of {name}', showAllPhotos: 'Show all {n} photos', photosOf: 'Photos of {name}',
  viewerHelp: 'Arrow keys move between photos, Escape closes. On large screens, select a photo to zoom in.',
  close: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out', previousPhoto: 'Previous photo', nextPhoto: 'Next photo', slideOf: '{i} of {n}',
  showPhoto: 'Show photo {i}', noPhoto: 'No photo yet', previousPhotoOf: 'Previous photo of {name}', nextPhotoOf: 'Next photo of {name}',
  raise: 'Show all about {name}', lower: 'Back to the photos',
} satisfies { [K in keyof ProfileLabels]?: K extends 'attrs' ? Partial<ProfileLabels['attrs']> : ProfileLabels[K] };

// without the names of facts and rules this flavour has no use for, which no part asks for here
export const PROFILE_LABELS = LABELS as unknown as ProfileLabels;

export const fillLabel = (template: string, values: Record<string, string | number>): string => template.replace(/\{(\w+)\}/g, (slot, key: string) => (key in values ? String(values[key]) : slot));
