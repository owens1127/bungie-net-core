import fs from 'fs';
import { OpenAPIObject, SchemaObject } from 'openapi3-ts';
import { ObservedCorrection, ObservedValueType, propertyRetypes } from './overrides.mjs';

const toSchema = (valueType: ObservedValueType): SchemaObject =>
  valueType.startsWith('array:')
    ? { type: 'array', items: { type: valueType.slice('array:'.length) as 'boolean' | 'number' | 'string' | 'object' } }
    : { type: valueType as 'boolean' | 'number' | 'string' | 'object' };

/** Components are either schemas or, prefixed with `responses:`, the wrapper schema of an endpoint response. */
function findSchema(doc: OpenAPIObject, component: string): SchemaObject | undefined {
  if (!component.startsWith('responses:')) return doc.components?.schemas?.[component] as SchemaObject | undefined;
  const response = doc.components?.responses?.[component.slice('responses:'.length)] as any;
  return response?.content?.['application/json']?.schema;
}

/**
 * Applies the corrections recorded in overrides.observed.json to the spec in memory, before anything is generated, so
 * the types and the contract-test schemas are built from the same corrected spec. Returns the corrections that no
 * longer apply, which usually means Bungie fixed the spec.
 */
export function applySpecCorrections(doc: OpenAPIObject, corrections: ObservedCorrection[]): ObservedCorrection[] {
  const stale: ObservedCorrection[] = [];
  for (const retype of propertyRetypes) {
    const target = findSchema(doc, retype.component);
    if (!target?.properties?.[retype.property]) {
      throw new Error(`propertyRetypes: ${retype.component}.${retype.property} no longer exists in the spec`);
    }
    const existing = target.properties[retype.property] as SchemaObject;
    target.properties[retype.property] = { description: existing.description, ...structuredClone(retype.schema) };
  }
  for (const correction of corrections) {
    // Manifest subset tables change the manifest types, not the spec schemas.
    if (correction.kind === 'subsetTable') continue;
    const schema = findSchema(doc, correction.component);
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

export function readObservedCorrections(file: string): ObservedCorrection[] {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
}
