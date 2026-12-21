import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { EndpointMeta } from '../model/endpoint-meta.mjs';

/** Writes src/meta.ts, the runtime record of every endpoint's access requirements. */
export class MetaFileGenerator {
  constructor(private readonly writer: SourceFileWriter) {}

  generate(entries: Record<string, EndpointMeta>): void {
    const body = [
      "export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled' | 'undocumented';",
      '',
      "export type ObservedAccess = 'user-auth' | 'signed-in' | 'web-session' | 'oauth-denied' | 'key-only' | 'restricted' | 'retired' | 'broken' | 'unknown';",
      '',
      'export interface EndpointMeta {',
      '  status: EndpointStatus;',
      '  scopes: readonly string[];',
      '  throttleSeconds?: number;',
      '  note?: string;',
      '  evidence?: string;',
      '  /** Only for undocumented endpoints: what a probe with only an API key saw. */',
      '  access?: ObservedAccess;',
      '}',
      '',
      '/** Access requirements for every endpoint, keyed by `Service.functionName`. */',
      `export const endpointMeta = ${JSON.stringify(entries, null, 2)} as const satisfies Record<string, EndpointMeta>;`
    ].join('\n');
    this.writer.writeTypeScript('src/meta', body + '\n');
  }
}
