// The words the stage layout (stage-profile.tsx, a client component) takes from the profile's labels: only these go to the browser.
import type { ProfileLabels } from '@/lib/directory/profile-labels';

export type StageLabels = Pick<ProfileLabels, 'photosOf' | 'photoOf' | 'previousPhoto' | 'nextPhoto' | 'slideOf' | 'raise' | 'lower'>;

export const stageLabels = ({ photosOf, photoOf, previousPhoto, nextPhoto, slideOf, raise, lower }: ProfileLabels): StageLabels => ({ photosOf, photoOf, previousPhoto, nextPhoto, slideOf, raise, lower });
