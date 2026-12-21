/** @see {@link https://bungie-net.github.io/#/components/schemas/Destiny.DestinyActivityTreeType} */
export const DestinyActivityTreeType = {
  FireteamFinder: 0,
  Curator: 1,
  EventHome: 2,
  SeasonHome: 3,
  Count: 4,
  /** Not documented in the spec; observed in live Bungie data. */
  Undocumented5: 5,
  /** Not documented in the spec; observed in live Bungie data. */
  Undocumented6: 6
} as const;
