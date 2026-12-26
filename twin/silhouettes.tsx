// The twin's placeholders (twin/README.md), in place of components/club-site/evening/silhouettes.tsx and
// components/club-site/angels/stand-in.tsx: blocks where the site draws a standing figure, in the same frame.
import { drawingFor } from './draw';

export type LookId = 'coat' | 'dress' | 'robe';

const LOOKS: readonly LookId[] = ['coat', 'dress', 'robe'];
const SRC = Object.fromEntries(LOOKS.map(look => [look, `data:image/svg+xml,${encodeURIComponent(drawingFor(`looks/prism-${look}`))}`]));

export function Silhouette({ look }: { look: LookId }) {
  return (
    <svg viewBox="0 0 240 580" aria-hidden focusable="false">
      <image href={SRC[look]} x="0" y="0" width="240" height="574" preserveAspectRatio="xMidYMax meet" />
    </svg>
  );
}

export const StandIn = ({ look }: { look: number }) => <Silhouette look={LOOKS[look % LOOKS.length]!} />;
