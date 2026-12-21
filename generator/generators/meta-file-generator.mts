import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { EndpointMeta } from '../model/endpoint-meta.mjs';

/** Writes src/meta.ts, the runtime record of every endpoint's access requirements. */
export class MetaFileGenerator {
  constructor(private readonly writer: SourceFileWriter) {}

  generate(entries: Record<string, EndpointMeta>): void {
    const body = [
      "export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled';",
      '',
      'export interface EndpointMeta {',
      '  status: EndpointStatus;',
      '  scopes: readonly string[];',
      '  throttleSeconds?: number;',
      '  note?: string;',
      '  evidence?: string;',
      '}',
      '',
      '/** Access requirements for every endpoint, keyed by `Service.functionName`. */',
      `export const endpointMeta = ${JSON.stringify(entries, null, 2)} as const satisfies Record<string, EndpointMeta>;`
    ].join('\n');
    this.writer.writeTypeScript('src/meta', body + '\n');
  }
}
