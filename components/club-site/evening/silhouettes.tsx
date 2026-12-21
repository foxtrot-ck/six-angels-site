// Placeholder figures for the evening prototype (evening-stage.tsx): one standing pose, drawn three times, each a
// complete figure in one look (coat, evening dress, short silk robe). They stand in for the full-length cut-outs a
// woman would choose herself, so the scroll timing can be judged before anyone makes a picture. Flat shapes, no
// anatomy: a placeholder says "a figure stands here", nothing more. Every look is fully dressed.
//
// The rule the real pictures must keep: one pose, one framing, each look fitting inside the one above it (coat over
// dress over robe), so a fading layer never shows an edge of the next one early.

export type LookId = 'coat' | 'dress' | 'robe';

const SKIN = '#9a8b80';
const HAIR = '#3a2a22';
const LINE = 'rgb(0 0 0 / 0.28)';

/** the shared pose: head, hair, neck, arms and legs (the garment of each look sits on top) */
function Pose() {
  const arm = 'M84 100 C74 110 72 150 70 190 L66 270 C66 279 75 279 76 270 L83 196 C87 160 91 130 93 112 Z';
  const leg = 'M90 250 L118 258 L114 400 L111 556 C111 566 99 566 99 556 L95 400 Z';
  return (
    <g>
      <path d="M95 52 C93 18 147 18 145 52 L150 124 C138 134 102 134 90 124 Z" fill={HAIR} />
      <ellipse cx="120" cy="54" rx="20" ry="25" fill={SKIN} />
      <rect x="112" y="74" width="16" height="24" fill={SKIN} />
      <path d="M84 98 C96 92 144 92 156 98 L152 170 C150 190 146 205 150 230 L154 262 C140 272 100 272 86 262 L90 230 C94 205 90 190 88 170 Z" fill={SKIN} />
      <path d={arm} fill={SKIN} />
      <path d={arm} fill={SKIN} transform="translate(240 0) scale(-1 1)" />
      <path d={leg} fill={SKIN} />
      <path d={leg} fill={SKIN} transform="translate(240 0) scale(-1 1)" />
      <ellipse cx="104" cy="560" rx="12" ry="5" fill={HAIR} />
      <ellipse cx="136" cy="560" rx="12" ry="5" fill={HAIR} />
    </g>
  );
}

function Coat() {
  const sleeve = 'M80 98 C67 110 65 150 63 190 L59 266 L77 268 L84 196 C88 160 92 130 95 112 Z';
  return (
    <g stroke={LINE} strokeWidth="1.2">
      <path d="M79 94 C96 86 144 86 161 94 L166 200 L178 474 C150 486 90 486 62 474 L74 200 Z" fill="#a9845a" />
      <path d={sleeve} fill="#9f7b52" />
      <path d={sleeve} fill="#9f7b52" transform="translate(240 0) scale(-1 1)" />
      <path d="M104 90 L120 154 L136 90" fill="none" />
      <path d="M120 154 L120 476" fill="none" />
      <rect x="74" y="206" width="92" height="9" fill="#8c6a44" />
    </g>
  );
}

function Dress() {
  return (
    <g stroke={LINE} strokeWidth="1.2">
      <path d="M99 110 L101 96 M141 110 L139 96" fill="none" stroke="#1d5f4c" strokeWidth="2.5" />
      <path d="M90 112 C100 104 140 104 150 112 L148 170 C146 190 144 202 146 222 L170 424 C142 436 98 436 70 424 L94 222 C96 202 94 190 92 170 Z" fill="#1f6b55" />
      <path d="M93 222 C108 230 132 230 147 222" fill="none" />
    </g>
  );
}

function Robe() {
  const sleeve = 'M86 102 C76 112 73 140 71 166 L89 171 C91 141 93 126 95 112 Z';
  return (
    <g stroke={LINE} strokeWidth="1.2">
      <path d="M85 99 C98 93 142 93 155 99 L157 204 L166 334 C142 346 98 346 74 334 L83 204 Z" fill="#e6d7c0" />
      <path d={sleeve} fill="#ddccb2" />
      <path d={sleeve} fill="#ddccb2" transform="translate(240 0) scale(-1 1)" />
      <path d="M110 97 L120 136 L130 97 Z" fill={SKIN} stroke="none" />
      <path d="M110 97 L120 136 L152 336" fill="none" />
      <rect x="83" y="200" width="74" height="8" fill="#cdb894" />
      <path d="M140 208 L146 250 M146 208 L156 246" fill="none" stroke="#cdb894" strokeWidth="4" />
    </g>
  );
}

const GARMENT: Record<LookId, () => React.JSX.Element> = { coat: Coat, dress: Dress, robe: Robe };

/** one complete placeholder figure in one look */
export function Silhouette({ look }: { look: LookId }) {
  const Garment = GARMENT[look];
  return (
    <svg viewBox="0 0 240 580" preserveAspectRatio="xMidYMax meet" aria-hidden focusable="false">
      <Pose />
      <Garment />
    </svg>
  );
}
