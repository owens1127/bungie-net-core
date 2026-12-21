import fs from 'fs';
import path from 'path';
import { BungieHttpClient } from '../../src/http';
import { CaptureCase } from './capture-cases';
import { ObservedEndpoints } from './fixtures';

export interface VariantOutcome {
  name: string;
  label: string;
  httpStatus: number;
  errorCode: number | null;
  errorStatus: string | null;
}

/** Runs capture cases through BungieHttpClient and records the raw status and body of each, whether or not it succeeded. */
export class CaseRecorder {
  readonly client: BungieHttpClient;
  private lastStatus = 0;
  private lastBody = '';

  constructor(options: { apiKey?: string; userAgent: string; accessToken?: string }) {
    this.client = new BungieHttpClient({
      apiKey: options.apiKey ?? '',
      userAgent: options.userAgent,
      accessToken: options.accessToken,
      fetch: async (url, init) => {
        const res = await fetch(url, init);
        this.lastStatus = res.status;
        this.lastBody = await res.clone().text();
        return res;
      }
    });
  }

  /** Writes each successful response to `<directory>/endpoints/<name>.json` and returns what every call did. */
  async run(cases: CaptureCase[], directory: string): Promise<ObservedEndpoints> {
    const observed: ObservedEndpoints = {};
    for (const { name, call } of cases) {
      this.lastStatus = 0;
      this.lastBody = '';
      await call(this.client.http).catch(() => undefined);

      let parsed: any = null;
      try {
        parsed = JSON.parse(this.lastBody);
      } catch {
        // recorded below as non-JSON
      }
      observed[name] = {
        httpStatus: this.lastStatus,
        json: parsed !== null,
        errorCode: parsed?.ErrorCode ?? null,
        errorStatus: parsed?.ErrorStatus ?? null,
        keyed: true
      };
      if (parsed?.ErrorCode === 1) this.write(path.join(directory, 'endpoints', `${name}.json`), this.lastBody);
    }
    this.write(path.join(directory, 'observed.json'), JSON.stringify(observed, null, 2));
    return observed;
  }

  /**
   * Runs one call and saves a successful body to `<directory>/<name>/<label>.json`. Returns the parsed body whether or
   * not the call succeeded, so later calls can use ids from it, and appends what happened to `outcomes`.
   */
  async record(
    name: string,
    label: string,
    call: (http: BungieHttpClient['http']) => Promise<unknown>,
    directory: string,
    outcomes: VariantOutcome[]
  ): Promise<any> {
    this.lastStatus = 0;
    this.lastBody = '';
    await call(this.client.http).catch(() => undefined);
    let parsed: any = null;
    try {
      parsed = JSON.parse(this.lastBody);
    } catch {
      // recorded below as non-JSON
    }
    outcomes.push({
      name,
      label,
      httpStatus: this.lastStatus,
      errorCode: parsed?.ErrorCode ?? null,
      errorStatus: parsed?.ErrorStatus ?? (parsed ? null : 'NonJson')
    });
    if (parsed?.ErrorCode === 1) this.write(path.join(directory, name, `${label}.json`), this.lastBody);
    return parsed;
  }

  write(file: string, contents: string) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
  }
}
