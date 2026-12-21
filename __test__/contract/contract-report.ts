import Ajv, { ErrorObject } from 'ajv';

export interface Divergence {
  /** Spec schema (without the schemas: prefix) that owns the property, when it can be determined. */
  component?: string;
  property?: string;
  /** JSON type of the extra property's value, for extra fields. */
  valueType?: string;
  /** The unlisted value, for enum divergences. */
  value?: number;
  /** Property path with array indexes and dictionary keys collapsed, e.g. /displayProperties/icon */
  path: string;
  kind: string;
  detail: string;
  count: number;
  example: unknown;
}

const describeValue = (value: unknown) => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value);

/** Like describeValue, but names the element type of a non-empty array so a property can be typed from it. */
const describeExtraValue = (value: unknown) => {
  if (!Array.isArray(value)) return describeValue(value);
  const elementTypes = new Set(value.map(describeValue));
  return elementTypes.size === 1 ? `array:${[...elementTypes][0]}` : 'array';
};

/** Collapses a table row, validated against the schema the library ships, into a list of distinct divergences. */
export class ContractReport {
  private readonly divergences = new Map<string, Divergence>();

  constructor(readonly subject: string) {}

  record(errors: ErrorObject[] | null | undefined, rowLabel: string) {
    for (const error of errors ?? []) {
      const base = error.instancePath.replace(/\/\d+/g, '/*');
      const { kind, path, detail } = this.classify(error, base);
      const owner = this.owner(error);
      const key = owner.component
        ? `${kind}|${owner.component}|${owner.property ?? ''}|${detail}`
        : `${kind}|${path}|${detail}`;
      const existing = this.divergences.get(key);
      if (existing) existing.count++;
      else this.divergences.set(key, { path, kind, detail, count: 1, example: rowLabel, ...owner });
    }
  }

  get list(): Divergence[] {
    return [...this.divergences.values()].sort((a, b) => b.count - a.count);
  }

  /** Property errors on a named spec schema can be turned into a correction automatically. */
  private owner(error: ErrorObject): Pick<Divergence, 'component' | 'property' | 'valueType' | 'value'> {
    const component: string | undefined = (error as any).parentSchema?.['x-component']?.replace(/^schemas:/, '');
    if (!component) return {};
    if (error.keyword === 'required') return { component, property: error.params.missingProperty };
    if (error.keyword === 'enum') return { component, value: (error as any).data };
    const property: string = error.params.additionalProperty;
    return { component, property, valueType: describeExtraValue((error as any).data?.[property]) };
  }

  private classify(error: ErrorObject, base: string) {
    switch (error.keyword) {
      case 'required':
        return { kind: 'missing', path: `${base}/${error.params.missingProperty}`, detail: 'absent but required' };
      case 'additionalProperties':
        return { kind: 'extra', path: `${base}/${error.params.additionalProperty}`, detail: 'not in the spec' };
      case 'type':
        return {
          kind: 'type',
          path: base,
          detail: `expected ${error.params.type}, got ${describeValue((error as any).data)}`
        };
      case 'enum':
        return { kind: 'enum', path: base, detail: `unlisted value ${JSON.stringify((error as any).data)}` };
      default:
        return { kind: error.keyword, path: base, detail: error.message ?? '' };
    }
  }
}

export const createValidator = () => new Ajv({ allErrors: true, strict: false, verbose: true });
