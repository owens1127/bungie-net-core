import { OpenAPIObject, PathItemObject, ReferenceObject, RequestBodyObject, SchemaObject } from 'openapi3-ts';
import path from 'path';
import _ from 'underscore';
import { isReferenceObject, getRef } from './open-api-3-util.mjs';
import { camelCase } from './writing-utils.mjs';
import { DictionaryComponentPattern, SingleComponentPattern } from './types.mjs';
import { isPropertyOptional } from './util.mjs';
import fs from 'fs';

type JsonSchema = Record<string, unknown>;

/**
 * Emits JSON Schemas mirroring the TypeScript the generator writes, for the contract tests. Optionality comes from the
 * same rule as the type generator, and the schema is strict: unknown properties and null values in non-nullable
 * positions are reported, because the generated types promise neither.
 */
export function generateJsonSchemas(doc: OpenAPIObject, pathsByTag: Record<string, [string, PathItemObject][]>) {
  const definitions: Record<string, JsonSchema> = {};

  const definitionName = (ref: string) => ref.replace('#/components/', '').replace('/', ':');
  const pointer = (ref: string) => ({ $ref: `#/definitions/${definitionName(ref)}` });

  const ensureDefinition = (ref: string) => {
    const name = definitionName(ref);
    if (name in definitions) return;
    definitions[name] = {};
    const converted = convert(getRef(doc, ref)!);
    // The hand-written ResponseComponent type makes data and disabled optional, because Bungie withholds the data of a
    // private profile, so the schema must agree with it rather than with the spec.
    if (DictionaryComponentPattern.test(name) || SingleComponentPattern.test(name)) {
      converted.required = (converted.required as string[] | undefined)?.filter(
        property => property !== 'data' && property !== 'disabled'
      );
    }
    // Annotation only, so a validation failure can be traced back to the spec schema that owns the property.
    definitions[name] = converted.properties || converted.enum ? { ...converted, 'x-component': name } : converted;
  };

  const convert = (schema: SchemaObject | ReferenceObject): JsonSchema => {
    if (isReferenceObject(schema)) {
      ensureDefinition(schema.$ref);
      return pointer(schema.$ref);
    }
    if (schema['x-enum-is-bitmask']) return { type: 'integer' };
    if (schema['x-enum-reference']) {
      ensureDefinition(schema['x-enum-reference'].$ref);
      return pointer(schema['x-enum-reference'].$ref);
    }
    if (schema.allOf) return convert(schema.allOf[0]);
    if (schema.enum) return { type: 'integer', enum: schema.enum };

    switch (schema.type) {
      case 'string':
        return { type: schema.format === 'byte' ? 'number' : 'string' };
      case 'integer':
        return { type: schema.format === 'int64' ? 'string' : 'integer' };
      case 'number':
      case 'boolean':
        return { type: schema.type };
      case 'array':
        return { type: 'array', items: convert(schema.items!) };
      case 'object':
        if (schema.properties) {
          const properties = _.mapObject(schema.properties, (property: SchemaObject | ReferenceObject) =>
            convert(property)
          );
          const required = Object.entries(schema.properties)
            .filter(
              ([name, property]: [string, SchemaObject]) =>
                !isPropertyOptional(name, property) && !property['x-destiny-component-type-dependency']
            )
            .map(([name]) => name);
          return { type: 'object', properties, required, additionalProperties: false };
        }
        if (schema.additionalProperties && typeof schema.additionalProperties !== 'boolean') {
          return { type: 'object', additionalProperties: convert(schema.additionalProperties) };
        }
        return { type: 'object' };
    }
    return {};
  };

  const endpoints: Record<string, JsonSchema> = {};
  const requests: Record<string, JsonSchema> = {};
  const publicPostEndpoints: string[] = [];
  _.forEach(pathsByTag, (paths, tag) =>
    _.forEach(paths, ([_route, pathDef]) => {
      const operation = pathDef.get || pathDef.post!;
      const name = camelCase(_.last(pathDef.summary!.split('.'))!);
      endpoints[`${tag}.${name}`] = convert(operation.responses['200']);
      const requestBody = operation.requestBody as RequestBodyObject | undefined;
      const bodySchema = requestBody?.content?.['application/json']?.schema;
      if (bodySchema) {
        requests[`${tag}.${name}`] = convert(bodySchema);
        if (pathDef.post && !operation.security?.length) publicPostEndpoints.push(`${tag}.${name}`);
      }
    })
  );

  const manifest: Record<string, JsonSchema> = {};
  _.forEach(doc.components!.schemas!, (schema: SchemaObject, name) => {
    if (schema['x-mobile-manifest-name']) {
      manifest[_.last(name.split('.'))!] = convert({ $ref: `#/components/schemas/${name}` });
    }
  });

  const output = path.join('./__test__/contract', 'schemas.generated.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(
    output,
    JSON.stringify({ endpoints, requests, publicPostEndpoints, manifest, definitions }, null, 1) + '\n'
  );
}
