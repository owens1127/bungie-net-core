import fs from 'fs';
import { RequestBodyObject, ReferenceObject, SchemaObject } from 'openapi3-ts';
import path from 'path';
import _ from 'underscore';
import { DictionaryComponentPattern, SingleComponentPattern } from '../model/definition.mjs';
import { Operation } from '../spec/operation-catalog.mjs';
import { SchemaReader } from '../spec/schema-reader.mjs';
import { PropertyOptionality } from '../types/property-optionality.mjs';

type JsonSchema = Record<string, unknown>;

/**
 * Emits JSON Schemas mirroring the TypeScript the generator writes, for the contract tests. Optionality comes from the
 * same rule as the type generator, and the schema is strict: unknown properties and null values in non-nullable
 * positions are reported, because the generated types promise neither.
 */
export class JsonSchemaGenerator {
  private readonly definitions: Record<string, JsonSchema> = {};

  constructor(private readonly reader: SchemaReader, private readonly optionality: PropertyOptionality) {}

  generate(operationsByTag: Record<string, Operation[]>, outputFile: string): void {
    const endpoints: Record<string, JsonSchema> = {};
    const requests: Record<string, JsonSchema> = {};
    const publicPostEndpoints: string[] = [];

    Object.values(operationsByTag).forEach(operations =>
      operations.forEach(operation => {
        const definition = operation.definition;
        endpoints[operation.key] = this.convert(definition.responses['200']);
        const body = (definition.requestBody as RequestBodyObject | undefined)?.content?.['application/json']?.schema;
        if (body) {
          requests[operation.key] = this.convert(body);
          if (operation.method === 'post' && !definition.security?.length) publicPostEndpoints.push(operation.key);
        }
      })
    );

    const manifest: Record<string, JsonSchema> = {};
    _.forEach(this.reader.doc.components!.schemas!, (schema: SchemaObject, name) => {
      if (schema['x-mobile-manifest-name']) {
        manifest[_.last(name.split('.'))!] = this.convert({ $ref: `#/components/schemas/${name}` });
      }
    });

    fs.mkdirSync(path.dirname(outputFile), { recursive: true });
    fs.writeFileSync(
      outputFile,
      JSON.stringify({ endpoints, requests, publicPostEndpoints, manifest, definitions: this.definitions }, null, 1) +
        '\n'
    );
  }

  private definitionName(ref: string): string {
    return ref.replace('#/components/', '').replace('/', ':');
  }

  private pointer(ref: string): JsonSchema {
    return { $ref: `#/definitions/${this.definitionName(ref)}` };
  }

  private ensureDefinition(ref: string): void {
    const name = this.definitionName(ref);
    if (name in this.definitions) return;
    this.definitions[name] = {};
    const converted = this.convert(this.reader.getRef(ref)!);
    // The hand-written ResponseComponent type makes data and disabled optional, because Bungie withholds the data of a
    // private profile, so the schema must agree with it rather than with the spec.
    if (DictionaryComponentPattern.test(name) || SingleComponentPattern.test(name)) {
      converted.required = (converted.required as string[] | undefined)?.filter(
        property => property !== 'data' && property !== 'disabled'
      );
    }
    // Annotation only, so a validation failure can be traced back to the spec schema that owns the property.
    this.definitions[name] = converted.properties || converted.enum ? { ...converted, 'x-component': name } : converted;
  }

  private convert(schema: SchemaObject | ReferenceObject): JsonSchema {
    if (SchemaReader.isReference(schema)) {
      this.ensureDefinition(schema.$ref);
      return this.pointer(schema.$ref);
    }
    if (schema['x-enum-is-bitmask']) return { type: 'integer' };
    if (schema['x-enum-reference']) {
      this.ensureDefinition(schema['x-enum-reference'].$ref);
      return this.pointer(schema['x-enum-reference'].$ref);
    }
    if (schema.allOf) return this.convert(schema.allOf[0]);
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
        return { type: 'array', items: this.convert(schema.items!) };
      case 'object':
        if (schema.properties) {
          const properties = _.mapObject(schema.properties, (property: SchemaObject | ReferenceObject) =>
            this.convert(property)
          );
          const required = Object.entries(schema.properties)
            .filter(
              ([name, property]: [string, SchemaObject]) =>
                !this.optionality.isOptional(name, property) && !property['x-destiny-component-type-dependency']
            )
            .map(([name]) => name);
          return { type: 'object', properties, required, additionalProperties: false };
        }
        if (schema.additionalProperties && typeof schema.additionalProperties !== 'boolean') {
          return { type: 'object', additionalProperties: this.convert(schema.additionalProperties) };
        }
        return { type: 'object' };
    }
    return {};
  }
}
