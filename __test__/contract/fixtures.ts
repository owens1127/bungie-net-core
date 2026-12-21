import path from 'path';

export const fixturesDir = path.join(__dirname, '..', '..', '__fixtures__');

export type ObservedEndpoints = Record<
  string,
  { httpStatus: number; json: boolean; errorCode: number | null; errorStatus: string | null; keyed: boolean }
>;

/** Responses generic over the manifest table are validated against the table the capture requested. */
export const entityDefinitionTables: Record<string, string> = {
  'Destiny2.getDestinyEntityDefinition': 'DestinyInventoryItemDefinition'
};
