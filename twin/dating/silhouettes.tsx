// The dating flavour's placeholders (twin/README.md), in place of components/club-site/evening/silhouettes.tsx and
// components/club-site/angels/stand-in.tsx: Meret herself where the site draws a standing figure, in the same frame.
import { lookSrc, STAND_IN } from '@/clubs/six-angels/looks';

export type LookId = 'coat' | 'dress' | 'robe';

const SRC: Readonly<Record<LookId, string>> = { coat: lookSrc(STAND_IN, 'ski'), dress: lookSrc(STAND_IN, 'everyday'), robe: lookSrc(STAND_IN, 'everyday') };

export function Silhouette({ look }: { look: LookId }) {
  return (
    <svg viewBox="0 0 240 580" aria-hidden focusable="false">
      <image href={SRC[look]} x="0" y="0" width="240" height="574" preserveAspectRatio="xMidYMax meet" />
    </svg>
  );
}

export const StandIn = ({ look }: { look: number }) => <Silhouette look={look % 2 ? 'coat' : 'dress'} />;
