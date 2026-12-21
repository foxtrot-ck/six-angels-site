// The studio behind her on the evening pages (evening-page.tsx, evening-scrub.tsx): a full-screen picture of an empty
// seamless backdrop (a grey wall curving into the floor, after the hero of mazierobranding.com.br that Matthew sent),
// separate from her cut-outs, which stand on it. Until the picture exists, the same sweep in plain CSS.
import s from './evening.module.css';

export function Backdrop({ src, className }: { src: string | true; className?: string }) {
  return (
    <div className={`${s.backdrop} ${className ?? ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- club art, as her looks */}
      {src !== true && <img src={src} alt="" decoding="async" className={s.backdropImg} />}
    </div>
  );
}
