// A sentence as a neon sign, on the dark (the home's "Wir nicht.", angels-landing.tsx). Our own, and plain CSS: the site's
// typeface with a white-hot core, the gas's colour around it and its light on the curtain behind. The words strike one after
// the other when the page is free to be looked at, then burn steadily; with reduced motion they are simply on. The idea is
// from React Bits' Neon Text, whose licence does not allow its code in a public repository: nothing here is copied from it.
import s from './neon-sign.module.css';

export function NeonSign({ text }: { text: string }) {
  return (
    <span className={s.sign}>
      {text.split(' ').map((word, i) => (
        <span key={i}>
          {i > 0 && ' '}
          <span className={s.word} style={{ '--nth': i } as React.CSSProperties}>
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}
