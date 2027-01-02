// What an iPhone shows while the app opens from the home screen. iOS takes no colour from the manifest for it: it wants a
// picture of exactly the screen's size, and shows white until the page is there when it finds none. Ours are one plain
// colour, the black under the home's picture (themes/index.ts `manifest`), with no name and no sign, so that an app
// installed under a discreet look (looks.ts) gives nothing away. Made by scripts/make-launch.mjs. Pure.

/** width and height in points, and pixels per point, of the upright iPhones */
export const LAUNCH_SCREENS = [
  [320, 568, 2],
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [420, 912, 3],
  [440, 956, 3],
] as const;

export const LAUNCH_PICTURES = LAUNCH_SCREENS.map(([w, h, r]) => ({
  url: `/icons/app-launch-${w * r}x${h * r}.png`,
  media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`,
}));
