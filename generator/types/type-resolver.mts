import { ReferenceObject, SchemaObject, isReferenceObject, isSchemaObject } from 'openapi3-ts';
import _ from 'underscore';
import { ImportSet } from '../emit/import-set.mjs';
import { DefinitionObject } from '../model/definition.mjs';

/** Turns spec schemas into TypeScript type expressions and records the imports each expression needs. */
export class TypeResolver {
  constructor(private readonly components: Map<string, DefinitionObject<any>>) {}

  resolve(schema: SchemaObject | ReferenceObject, imports: ImportSet, dependency: string[] | null = null): string {
    if (isSchemaObject(schema) && 'x-destiny-component-type-dependency' in schema) {
      dependency = [`"${schema['x-destiny-component-type-dependency']}"`];
    }

    let module: DefinitionObject<any>['module'];
    if (isReferenceObject(schema)) {
      const definition = this.components.get(schema.$ref);
      if (!definition) throw Error('Missing reference');
      module = definition.module;
    } else if ('x-enum-reference' in schema) {
      module = this.components.get(schema['x-enum-reference'].$ref)!.module;
    } else {
      return this.resolveInline(schema, imports, dependency);
    }

    switch (module.type) {
      case 'primitive':
        throw Error('primtive value');
      case 'enum':
      case 'normal':
        imports.add(module.fileName, module.importName);
        return module.importName;
      case 'appliedToInterface': {
        imports.addInterface(module.interface);
        const child = module.child ? this.resolve(module.child, imports, dependency) : null;
        return module.parameterName(..._.compact([child, ...(dependency ?? []), 'T']));
      }
      case 'genericParams':
        imports.add(module.fileName, module.importName);
        module.interfaces.forEach(serviceInterface => imports.addInterface(serviceInterface));
        module.additionalReferences.forEach(ref => this.resolve({ $ref: ref }, imports, dependency));
        return module.parameterName;
    }
  }

  moduleOf(component: string): DefinitionObject<any>['module'] {
    return this.components.get(component)!.module;
  }

  /** int64 is a string in JSON because JavaScript cannot represent it as a number. */
  static dictionaryKey(primitive: 'int32' | 'uint32' | 'int64'): 'string' | 'number' {
    return primitive === 'int64' ? 'string' : 'number';
  }

  private resolveInline(schema: SchemaObject, imports: ImportSet, dependency: string[] | null): string {
    switch (schema.type) {
      case 'string':
        return schema.format === 'byte' ? 'number' : 'string';
      case 'integer':
        return TypeResolver.dictionaryKey(schema.format as any);
      case 'array':
        return this.resolve(schema.items!, imports, dependency) + '[]';
      case 'object':
        if (schema.allOf) return this.resolve(schema.allOf[0], imports, dependency);
        if (
          schema.additionalProperties &&
          schema['x-dictionary-key'] &&
          typeof schema.additionalProperties !== 'boolean'
        ) {
          const keySchema: SchemaObject | ReferenceObject = schema['x-dictionary-key'];
          const key = isReferenceObject(keySchema) ? 'number' : this.resolve(keySchema, imports, dependency);
          const value = this.resolve(schema.additionalProperties, imports, dependency);
          const keyExpression = key === 'number' || key === 'string' ? `key: ${key}` : `key in ${key}`;
          return `{ [${keyExpression}]: ${value} }`;
        }
    }
    return schema.type!;
  }
}
