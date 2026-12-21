import { OpenAPIObject, ParameterObject, SchemaObject } from 'openapi3-ts';
import { ObservedCorrection, ObservedValueType, parameterLocationOverrides, propertyRetypes } from '../overrides.mjs';
import { SchemaReader } from './schema-reader.mjs';

const toSchema = (valueType: ObservedValueType): SchemaObject =>
  valueType.startsWith('array:')
    ? { type: 'array', items: { type: valueType.slice('array:'.length) as 'boolean' | 'number' | 'string' | 'object' } }
    : { type: valueType as 'boolean' | 'number' | 'string' | 'object' };

/**
 * Applies everything this library knows beyond the published spec to the spec in memory, before anything is generated,
 * so the types and the contract-test schemas are built from the same corrected spec.
 */
export class SpecCorrector {
  constructor(private readonly doc: OpenAPIObject) {}

  /** Returns the observed corrections that no longer apply, which usually means Bungie fixed the spec. */
  apply(observed: ObservedCorrection[]): ObservedCorrection[] {
    this.applyParameterLocations();
    this.applyRetypes();
    return this.applyObserved(observed);
  }

  private applyParameterLocations() {
    Object.values(this.doc.paths).forEach(item => {
      const parameters = ((item.get ?? item.post)?.parameters ?? []) as ParameterObject[];
      parameters.forEach(parameter => {
        const override = parameterLocationOverrides.find(candidate => candidate.name === parameter.name);
        if (override) parameter.in = override.in;
      });
    });
  }

  private applyRetypes() {
    for (const retype of propertyRetypes) {
      const target = this.findSchema(retype.component);
      const existing = target?.properties?.[retype.property] as SchemaObject | undefined;
      if (!target?.properties || !existing) {
        throw new Error(`propertyRetypes: ${retype.component}.${retype.property} no longer exists in the spec`);
      }
      target.properties[retype.property] = { description: existing.description, ...structuredClone(retype.schema) };
    }
  }

  private applyObserved(corrections: ObservedCorrection[]): ObservedCorrection[] {
    const stale: ObservedCorrection[] = [];
    for (const correction of corrections) {
      // Manifest subset tables change the manifest types, not the spec schemas.
      if (correction.kind === 'subsetTable') continue;
      const schema = this.findSchema(correction.component);
      if (correction.kind === 'enumValue') {
        const values: SchemaObject[] | undefined = schema?.['x-enum-values'];
        if (schema?.enum && values && !schema.enum.includes(correction.value)) {
          schema.enum.push(correction.value);
          values.push({
            numericValue: correction.value,
            identifier: `Undocumented${correction.value}`,
            description: 'Not documented in the spec; observed in live Bungie data.'
          });
        } else stale.push(correction);
        continue;
      }
      const property = schema?.properties?.[correction.property] as SchemaObject | undefined;
      if (correction.kind === 'optional') {
        if (property) property['x-optional'] = true;
        else stale.push(correction);
      } else if (schema?.properties && !property) {
        schema.properties[correction.property] = {
          ...toSchema(correction.valueType),
          description: 'Not documented in the spec; observed in live Bungie data.',
          'x-optional': true
        };
      } else {
        stale.push(correction);
      }
    }
    return stale;
  }

  /** Components are schemas or, prefixed with `responses:`, the wrapper schema of an endpoint response. */
  private findSchema(component: string): SchemaObject | undefined {
    if (!component.startsWith('responses:')) {
      return this.doc.components?.schemas?.[component] as SchemaObject | undefined;
    }
    return new SchemaReader(this.doc).getRef(`#/components/responses/${component.slice('responses:'.length)}`);
  }
}
