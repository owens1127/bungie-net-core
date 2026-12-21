import { BungieHttpProtocol } from '../../src';
import { followTag, captureActivity } from '../../src/restricted/undocumented/Activity';

describe('undocumented route clients', () => {
  const requests: { baseUrl: string; method: string; query: string; body: unknown }[] = [];
  const http = (async config => {
    requests.push({
      baseUrl: config.baseUrl,
      method: config.method,
      query: config.searchParams?.toString() ?? '',
      body: config.body
    });
    return { ErrorCode: 1 };
  }) as BungieHttpProtocol;

  beforeEach(() => (requests.length = 0));

  it('fills path parameters in order into the Platform URL', async () => {
    await captureActivity(http, 42, { any: 'body' });
    expect(requests).toEqual([
      {
        baseUrl: 'https://www.bungie.net/Platform/Activity/Capture/Activity/42/',
        method: 'POST',
        query: '',
        body: { any: 'body' }
      }
    ]);
  });

  it('sends only the query parameters that were given', async () => {
    await followTag(http, { tag: 'raid' });
    expect(requests[0].query).toEqual('tag=raid');
  });
});
