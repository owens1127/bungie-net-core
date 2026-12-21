import { BungieApiError, BungieHttpClient, BungieNonJsonResponseError } from '../../src/http';

const config = { method: 'GET' as const, baseUrl: 'https://www.bungie.net/Platform/Settings/' };

const clientReturning = (status: number, body: string, calls: { url: string; init: RequestInit }[] = []) =>
  new BungieHttpClient({
    apiKey: 'test-key',
    userAgent: 'test-agent',
    fetch: (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(body, { status });
    }) as typeof fetch
  });

describe('BungieHttpClient', () => {
  it('identifies the application and sends the key and token Bungie needs', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const client = clientReturning(200, JSON.stringify({ ErrorCode: 1, Response: {} }), calls);
    client.accessToken = 'token';
    await client.http(config);

    const headers = calls[0].init.headers as Headers;
    expect(headers.get('User-Agent')).toEqual('test-agent');
    expect(headers.get('X-API-KEY')).toEqual('test-key');
    expect(headers.get('Authorization')).toEqual('Bearer token');
  });

  it('sends the csrf header and cookie credentials that a bungie.net session needs', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const client = new BungieHttpClient({
      apiKey: 'test-key',
      userAgent: 'test-agent',
      csrfToken: 'csrf-value',
      credentials: 'include',
      fetch: (async (url: string, init: RequestInit) => {
        calls.push({ url, init });
        return new Response(JSON.stringify({ ErrorCode: 1, Response: {} }), { status: 200 });
      }) as typeof fetch
    });
    await client.http(config);

    expect((calls[0].init.headers as Headers).get('x-csrf')).toEqual('csrf-value');
    expect(calls[0].init.credentials).toEqual('include');
  });

  it('throws a typed error carrying the status when Bungie returns an HTML block page', async () => {
    const client = clientReturning(403, '<html>Attention Required! | Cloudflare</html>');
    const error: any = await client.http(config).catch(e => e);
    expect(error).toBeInstanceOf(BungieNonJsonResponseError);
    expect(error.httpStatus).toEqual(403);
  });

  it('throws a typed error exposing the Bungie error when ErrorCode is not Success', async () => {
    const body = {
      ErrorCode: 99,
      ErrorStatus: 'WebAuthRequired',
      Message: 'Please sign-in',
      ThrottleSeconds: 0,
      MessageData: {}
    };
    const error: any = await clientReturning(401, JSON.stringify(body))
      .http(config)
      .catch(e => e);
    expect(error).toBeInstanceOf(BungieApiError);
    expect(error.ErrorStatus).toEqual('WebAuthRequired');
    expect(error.httpStatus).toEqual(401);
  });

  it('refuses a plain http URL, because the redirect would drop the Authorization header', async () => {
    const client = clientReturning(200, '{}');
    await expect(client.http({ ...config, baseUrl: 'http://www.bungie.net/Platform/Settings/' })).rejects.toThrow(
      'https'
    );
  });
});
