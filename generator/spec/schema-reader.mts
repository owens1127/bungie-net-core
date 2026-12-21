import { OpenAPIObject, ReferenceObject, RequestBodyObject, SchemaObject } from 'openapi3-ts';

/** Read access to the parts of an OpenAPI document that generation depends on. */
export class SchemaReader {
  constructor(readonly doc: OpenAPIObject) {}

  /** Resolves a `#/…` reference; a response component resolves to its JSON body schema. */
  getRef(ref: string): SchemaObject | undefined {
    const segments = ref.replace('#/', '').split('/');
    let result: any = this.doc;
    let segment = segments.shift();
    while (segment) {
      result = result[segment];
      segment = segments.shift();
    }
    if (!result) return undefined;
    return result.content ? result.content['application/json'].schema : result;
  }

  isEnum(component: string): boolean {
    return !!this.getRef(component)?.['x-enum-values'];
  }

  mobileManifestName(component: string): string | undefined {
    return this.getRef(component)!['x-mobile-manifest-name'] as string | undefined;
  }

  hasConditionalComponents(component: string): boolean {
    return Object.values(this.getRef(component)?.properties ?? {}).some(
      (property: SchemaObject) => property['x-destiny-component-type-dependency']
    );
  }

  /** The component a schema ultimately refers to, looking through arrays, dictionaries, enums, and allOf. */
  referencedType(schema: SchemaObject | ReferenceObject): string | undefined {
    if (SchemaReader.isReference(schema)) return schema.$ref;
    if (schema['x-enum-reference']) return schema['x-enum-reference'].$ref;
    if (schema.items) return this.referencedType(schema.items);
    if (schema.allOf) return this.referencedType(schema.allOf[0]);
    if (schema.additionalProperties && typeof schema.additionalProperties !== 'boolean') {
      return this.referencedType(schema.additionalProperties);
    }
    return undefined;
  }

  static isReference(schema: SchemaObject | ReferenceObject): schema is ReferenceObject {
    return (schema as ReferenceObject).$ref !== undefined;
  }

  static isRequestBody(requestBody: RequestBodyObject | ReferenceObject): requestBody is RequestBodyObject {
    return (requestBody as RequestBodyObject).content !== undefined;
  }
}
