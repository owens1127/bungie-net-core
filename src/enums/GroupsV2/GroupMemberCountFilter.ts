/** @see {@link https://bungie-net.github.io/#/components/schemas/GroupsV2.GroupMemberCountFilter} */
export const GroupMemberCountFilter = {
  All: 0,
  OneToTen: 1,
  ElevenToOneHundred: 2,
  GreaterThanOneHundred: 3
} as const;
