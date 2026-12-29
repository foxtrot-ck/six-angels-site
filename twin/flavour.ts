// Which harmless twin this is (twin/README.md): SITE_TWIN=on is "6 Shapes", SITE_TWIN=dating is "Ufer", a tame dating app
// with one invented profile. Unset or empty: the real site. next.config.ts writes the value into the browser's code too.
export type TwinFlavour = 'shapes' | 'dating';

export function twinFlavour(): TwinFlavour | undefined {
  if (process.env.SITE_TWIN === 'on') return 'shapes';
  if (process.env.SITE_TWIN === 'dating') return 'dating';
  return undefined;
}
