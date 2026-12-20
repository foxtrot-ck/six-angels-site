'use client';

// The guide's country (Switzerland, Germany, Austria): one choice for the whole page. The page renders every
// country's law, steps and addresses (marked data-for); the choice is an attribute on the page's root, and the
// stylesheet shows the matching ones (guide.module.css). So without script the page shows the first country, and
// the switch never refetches anything.
import { createContext, useContext, useState, type ReactNode } from 'react';
import s from './guide.module.css';

interface Country {
  id: string;
  /** "CH" */
  code: string;
  /** "Switzerland" */
  name: string;
}

const Ctx = createContext<{ country: string; set: (c: string) => void }>({ country: '', set: () => {} });

export function GuideCountryScope({ first, className, children }: { first: string; className?: string; children: ReactNode }) {
  const [country, set] = useState(first);
  return (
    <Ctx.Provider value={{ country, set }}>
      <div className={className} data-country={country}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function CountrySwitch({ countries, label }: { countries: Country[]; label: string }) {
  const { country, set } = useContext(Ctx);
  return (
    <div className={s.switch} role="group" aria-label={label}>
      {countries.map(c => (
        <button key={c.id} type="button" className={s.switchBtn} aria-pressed={country === c.id} onClick={() => set(c.id)}>
          <span aria-hidden>{c.code}</span>
          <span className={s.srOnly}>{c.name}</span>
        </button>
      ))}
    </div>
  );
}
