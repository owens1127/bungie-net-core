/** @see {@link https://bungie-net.github.io/#/components/schemas/Destiny.HistoricalStats.Definitions.DestinyStatsMergeMethod} */
export const DestinyStatsMergeMethod = {
  /** When collapsing multiple instances of the stat together, add the values. */
  Add: 0,
  /** When collapsing multiple instances of the stat together, take the lower value. */
  Min: 1,
  /** When collapsing multiple instances of the stat together, take the higher value. */
  Max: 2
} as const;
