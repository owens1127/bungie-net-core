/** @see {@link https://bungie-net.github.io/#/components/schemas/Destiny.DestinyActivityTreeChildSortMode} */
export const DestinyActivityTreeChildSortMode = {
  Investment: 0,
  FocusFirst: 1,
  BonusAndFocusFirst: 2,
  /** Not documented in the spec; observed in live Bungie data. */
  Undocumented3: 3
} as const;
