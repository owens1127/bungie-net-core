import type { BungieHttpProtocol } from './index.js';
import { PlatformErrorCodes } from './enums/Exceptions/PlatformErrorCodes.js';
import type { BungieNetResponse } from './interfaces/BungieNetResponse.js';

export interface BungieHttpClientOptions {
  apiKey: string;
  /** Identifies your application to Bungie, for example `my-app/1.2 (contact@example.com)`. */
  userAgent: string;
  accessToken?: string;
  /**
   * The value of the bungleatk cookie, sent as the x-csrf header. Routes that only accept a bungie.net session cookie
   * (for example from a browser extension running on bungie.net) also need it.
   */
  csrfToken?: string;
  /** Pass 'include' to send the browser's bungie.net cookies, for code running inside a bungie.net session. */
  credentials?: 'omit' | 'same-origin' | 'include';
  fetch?: typeof fetch;
}

/** Bungie answered with something that is not JSON, such as an outage page or a Cloudflare block. */
export class BungieNonJsonResponseError extends Error {
  constructor(readonly httpStatus: number, readonly bodyStart: string) {
    super(`Bungie returned a non-JSON response (HTTP ${httpStatus})`);
    this.name = 'BungieNonJsonResponseError';
  }
}

/** Bungie answered with JSON whose ErrorCode is not Success. */
export class BungieApiError extends Error implements Omit<BungieNetResponse<unknown>, 'Response'> {
  readonly ErrorCode: BungieNetResponse<unknown>['ErrorCode'];
  readonly ErrorStatus: string;
  readonly Message: string;
  readonly MessageData: { [key: string]: string };
  readonly ThrottleSeconds: number;
  readonly DetailedErrorTrace?: string;

  constructor(response: BungieNetResponse<unknown>, readonly httpStatus: number) {
    super(`${response.ErrorStatus}: ${response.Message}`);
    this.name = 'BungieApiError';
    this.ErrorCode = response.ErrorCode;
    this.ErrorStatus = response.ErrorStatus;
    this.Message = response.Message;
    this.MessageData = response.MessageData;
    this.ThrottleSeconds = response.ThrottleSeconds;
    this.DetailedErrorTrace = response.DetailedErrorTrace;
  }
}

/**
 * A BungieHttpProtocol that sends the headers Bungie expects, refuses insecure URLs (a redirect from http drops the
 * Authorization header), and throws typed errors instead of returning HTML or error bodies as if they were data.
 */
export class BungieHttpClient {
  accessToken?: string;
  csrfToken?: string;
  private readonly fetchImplementation: typeof fetch;

  constructor(private readonly options: BungieHttpClientOptions) {
    this.accessToken = options.accessToken;
    this.csrfToken = options.csrfToken;
    this.fetchImplementation = options.fetch ?? fetch;
  }

  readonly http: BungieHttpProtocol = <R, B = unknown>(config: Parameters<BungieHttpProtocol>[0]) =>
    this.send<R>(config);

  private async send<R>(config: Parameters<BungieHttpProtocol>[0]): Promise<R> {
    const url = config.baseUrl + (config.searchParams ? '?' + config.searchParams.toString() : '');
    if (!url.startsWith('https://')) throw new Error(`Bungie requests must use https, got ${url}`);

    const headers = new Headers({ 'X-API-KEY': this.options.apiKey, 'User-Agent': this.options.userAgent });
    if (this.accessToken) headers.set('Authorization', `Bearer ${this.accessToken}`);
    if (this.csrfToken) headers.set('x-csrf', this.csrfToken);

    let body: string | URLSearchParams | undefined;
    if (config.contentType) headers.set('Content-Type', config.contentType);
    if (config.contentType === 'application/json') body = JSON.stringify(config.body);
    else if (config.contentType === 'application/x-www-form-urlencoded') body = config.body as URLSearchParams;

    const res = await this.fetchImplementation(url, {
      method: config.method,
      headers,
      body,
      redirect: 'error',
      ...(this.options.credentials && { credentials: this.options.credentials })
    });
    const text = await res.text();

    let parsed: BungieNetResponse<unknown>;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new BungieNonJsonResponseError(res.status, text.slice(0, 200));
    }
    if (parsed.ErrorCode !== undefined && parsed.ErrorCode !== PlatformErrorCodes.Success) {
      throw new BungieApiError(parsed, res.status);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
    return parsed as R;
  }
}
