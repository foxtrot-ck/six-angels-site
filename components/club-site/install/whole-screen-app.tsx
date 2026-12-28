'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { keepWholeScreen } from './whole-screen';

/** no empty strip below the installed iPhone app: looked at when it opens, when it comes back, and on every new page */
export function WholeScreen() {
  const path = usePathname();
  useEffect(() => keepWholeScreen(), [path]);
  return null;
}
