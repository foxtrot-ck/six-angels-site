// A plain grey standing figure for a woman who has no full-length cut-out yet (houses-studio.tsx): one flat shape in
// three outlines, all fully dressed. It says "she is here", nothing about how she looks.
const HEAD = 'M96 54C93 18 147 18 144 54L149 112C138 122 102 122 91 112Z';
const LEGS = 'M96 380H118L113 562H99ZM122 380H144L141 562H127ZM92 556h22v18H88zM126 556h22l4 18h-26z';
const OUTFITS = [
  'M80 98C98 86 142 86 160 98L172 190 178 268 164 270 160 210 176 470C150 482 90 482 64 470L80 210 76 270 62 268 68 190Z',
  'M88 100C100 90 140 90 152 100L166 186 172 262 161 264 150 196 147 222 168 430C142 440 98 440 72 430L93 222 90 196 79 264 68 262 74 186Z',
  'M84 98C98 88 142 88 156 98L176 176 158 236 151 230 158 178 149 150 148 220 154 330 146 480H94L86 330 92 220 91 150 82 178 89 230 82 236 64 176Z',
];

export function StandIn({ look }: { look: number }) {
  const i = look % OUTFITS.length;
  return (
    <svg viewBox="0 0 240 580" aria-hidden focusable="false" fill={`var(--stand-in-${i + 1})`}>
      <path d={HEAD} />
      <path d={LEGS} />
      <path d={OUTFITS[i]} />
    </svg>
  );
}
