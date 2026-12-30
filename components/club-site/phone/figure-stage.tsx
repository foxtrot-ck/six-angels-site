'use client';
// The figure stage (after Volt in the Construct Design library): her figure standing on a lit floor, with a contact
// shadow under her feet and a faint reflection. One part, used unchanged by both phone layouts; a layout only says
// where the floor is and how tall she stands (--fig-bottom and --fig-h in phone.module.css).
//
// Each look is a still or a clip. A clip replaces its still in the same box, so real footage changes neither the
// stage's size, nor the cover, nor the bars. Still never mounts a <video>, so no clip is loaded.
import { useRef } from 'react';
import { Silhouette } from '@/components/club-site/evening/silhouettes';
import type { StageLook } from '../evening/evening-stage';
import { LookPicture } from '../evening/look-picture';
import { Spin } from '../evening/spin';
import { usePhone } from './phone-state';
import { useSlowZoom } from './slow-zoom';
import { useZoomOn } from './zoom-switch';
import c from './phone.module.css';

function Layers({ looks, look, moving, label }: { looks: StageLook[]; look: number; moving: boolean; label?: string }) {
  return (
    <>
      {looks.map((l, i) => {
        const on = i === look;
        return (
          <div key={l.id} className={c.look} data-on={on ? '' : undefined}>
            {l.clip && moving && on ? (
              <video className={c.lookMedia} src={l.clip} poster={l.src} autoPlay muted loop playsInline aria-label={label} />
            ) : l.src ? (
              <Spin src={moving ? l.spin : undefined} on={on} wait={1000}>
                <LookPicture className={c.lookMedia} src={l.src} moving={l.moving} play={moving} near={on || i === look + 1} alt={on && label ? label : ''} />
              </Spin>
            ) : (
              <Silhouette look={l.silhouette ?? 'dress'} />
            )}
          </div>
        );
      })}
    </>
  );
}

/** a few flakes over a look that asks for them; never rendered while Still */
function Snow() {
  return (
    <div className={c.snow} aria-hidden>
      {Array.from({ length: 14 }, (_, k) => (
        <i key={k} style={{ left: `${4 + k * 7}%`, animationDelay: `${-((k * 0.37) % 5)}s`, animationDuration: `${4 + (k % 4) * 0.7}s` }} />
      ))}
    </div>
  );
}

export function FigureStage({ looks, name, label, switchable }: { looks: StageLook[]; name: string; /** the menu offers the slow zoom's switch */ switchable: boolean; /** what a placeholder figure stands for */ label?: string }) {
  const { look, still, free } = usePhone();
  const cur = looks[look];
  const camera = useRef<HTMLDivElement>(null);
  useSlowZoom(camera, look, cur?.zoom, useZoomOn(switchable));
  const alt = label ? `${label}: ${cur?.name ?? ''}` : `${name}, ${cur?.name ?? ''}`;
  return (
    <>
      {cur?.ambient === 'snow' && !still && free && <Snow />}
      {/* her, her shadow and the light on the floor move as one; her name behind her stays, so the room has depth */}
      <div ref={camera} className={c.camera}>
        <div className={c.floorLight} aria-hidden />
        <div className={c.floorShadow} aria-hidden />
        <div className={c.figure} role={cur?.src || cur?.clip ? undefined : 'img'} aria-label={cur?.src || cur?.clip ? undefined : alt}>
          <Layers looks={looks} look={look} moving={!still} label={alt} />
          <div className={c.reflect} aria-hidden>
            <Layers looks={looks} look={look} moving={false} />
          </div>
        </div>
      </div>
    </>
  );
}
