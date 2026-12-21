import path from 'path';

export const fixturesDir = path.join(__dirname, '..', '..', '__fixtures__');

export type ObservedEndpoints = Record<
  string,
  { httpStatus: number; json: boolean; errorCode: number | null; errorStatus: string | null; keyed: boolean }
>;
