import { SchemaObject } from 'openapi3-ts';

/**
 * Decides whether a generated property may be absent. The type generator and the JSON schema generator share this, so
 * the contract tests check exactly the optionality that ships in the types.
 */
export class PropertyOptionality {
  constructor(private readonly overriddenProperties: readonly { property: string }[]) {}

  isOptional(property: string, schema: SchemaObject): boolean {
    return (
      !!schema.nullable ||
      !!schema['x-optional'] ||
      this.overriddenProperties.some(override => override.property === property) ||
      !!schema.description?.toLowerCase().includes('null')
    );
  }
}
