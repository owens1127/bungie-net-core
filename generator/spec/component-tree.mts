import { ParameterObject, ReferenceObject, SchemaObject } from 'openapi3-ts';
import _ from 'underscore';
import {
  BaseItemComponentSetPattern,
  DefinitionObject,
  DestinyComponentTypeEnumComponent,
  DestinyDefinitionModel,
  DestinyVendorItemComponentSetPattern,
  DictionaryComponentPattern,
  ItemComponentSetPattern,
  ServiceInterfaces,
  SingleComponentPattern
} from '../model/definition.mjs';
import { TypeResolver } from '../types/type-resolver.mjs';
import { Operation } from './operation-catalog.mjs';
import { SchemaReader } from './schema-reader.mjs';

/** Every schema reachable from an operation, and how each one is emitted. */
export class ComponentTree {
  private constructor(readonly definitions: Map<string, DefinitionObject<any>>) {}

  static build(operations: Operation[], reader: SchemaReader): ComponentTree {
    const reachable = new ReachableComponents(reader).from(operations);
    const definitions = new Map<string, DefinitionObject<any>>();
    reachable.forEach(component => definitions.set(component, new DefinitionFactory(reader).create(component)));
    return new ComponentTree(definitions);
  }

  /** Definitions that get a generated file, grouped by that file. */
  byFile(): Record<string, DefinitionObject<'normal' | 'genericParams' | 'enum'>[]> {
    const grouped = _.groupBy(Array.from(this.definitions.values()), definition =>
      ['normal', 'genericParams', 'enum'].includes(definition.module.type) ? (definition.module as any).fileName : ''
    );
    delete grouped[''];
    return grouped;
  }

  withManifestTable(): DefinitionObject<any>[] {
    return Array.from(this.definitions.values()).filter(definition => definition.data.manifest);
  }
}

class ReachableComponents {
  private readonly found = new Set<string>();

  constructor(private readonly reader: SchemaReader) {}

  from(operations: Operation[]): Set<string> {
    const direct = new Set<string>();
    operations.forEach(operation => this.referencedBy(operation).forEach(component => direct.add(component)));
    direct.forEach(component => this.found.add(component));
    direct.forEach(component => this.addFromComponent(component));
    return this.found;
  }

  private referencedBy(operation: Operation): Set<string> {
    const method = operation.definition;
    const parameters = (method.parameters || []) as ParameterObject[];
    const types = new Set(
      parameters.map(parameter => this.reader.referencedType(parameter.schema!)).filter(Boolean)
    ) as Set<string>;

    const requestBody = method.requestBody;
    if (requestBody && SchemaReader.isRequestBody(requestBody)) {
      const bodyType = this.reader.referencedType(requestBody.content['application/json'].schema!);
      if (bodyType) types.add(bodyType);
    }

    const returnType = this.reader.referencedType(method.responses['200']);
    if (returnType) types.add(returnType);
    return types;
  }

  private addFromComponent(definition: string) {
    const component = this.reader.getRef(definition);
    if (!component) return;

    if (component.type === 'array') {
      this.addSchema(component.items!);
    } else if (component.type === 'object') {
      Object.values(component.properties ?? {}).forEach(schema =>
        this.addSchema(schema as SchemaObject | ReferenceObject)
      );
      (component.allOf || []).forEach((schema: SchemaObject | ReferenceObject) => this.addSchema(schema));
      if (component.additionalProperties && typeof component.additionalProperties !== 'boolean') {
        this.addSchema(component.additionalProperties);
      }
    }
  }

  private addSchema(schema: SchemaObject | ReferenceObject) {
    this.addComponent(this.reader.referencedType(schema));
    if ((schema as SchemaObject)['x-mapped-definition']) {
      this.addComponent((schema as SchemaObject)['x-mapped-definition'].$ref);
    }
  }

  private addComponent(definition: string | undefined) {
    if (definition && !this.found.has(definition)) {
      this.found.add(definition);
      this.addFromComponent(definition);
    }
  }
}

class DefinitionFactory {
  constructor(private readonly reader: SchemaReader) {}

  create(component: string): DefinitionObject<any> {
    const ref = this.reader.getRef(component)!;
    const data: DefinitionObject['data'] = {
      hasConditionalComponents: this.reader.hasConditionalComponents(component),
      manifest: this.reader.mobileManifestName(component)
    };
    return { component, ref, module: this.moduleFor(component, ref, data), data };
  }

  private moduleFor(
    component: string,
    ref: SchemaObject,
    data: DefinitionObject<any>['data']
  ): DefinitionObject<any>['module'] {
    const split = component.split('/');
    const parts = _.last(split)!.split('.');
    const pathToDefinition = parts.join('/');
    const componentName = _.last(parts)!;

    const root = split.slice(2, split.length - 1).join('/');
    if (root === 'responses') {
      return {
        type: 'appliedToInterface',
        interface: ServiceInterfaces.BungieResponse,
        parameterName: name => `${ServiceInterfaces.BungieResponse}<${name}>`,
        child: ref.properties!.Response
      };
    }

    if (pathToDefinition === 'boolean' || pathToDefinition === 'int32' || pathToDefinition === 'int64') {
      return { type: 'primitive' };
    }

    if (this.reader.isEnum(component)) {
      return {
        type: 'enum',
        importName: componentName,
        fileName: `./models/${pathToDefinition}`,
        enumFile: `./enums/${pathToDefinition}`
      };
    }

    const dictionary = component.match(DictionaryComponentPattern);
    if (dictionary) {
      const key = TypeResolver.dictionaryKey(dictionary[1] as any);
      const child = (ref.properties!.data as SchemaObject).additionalProperties as SchemaObject | ReferenceObject;
      return {
        type: 'appliedToInterface',
        parameterName: (...args) =>
          `${ServiceInterfaces.DictionaryComponent}<${key}, ${args[0]}, ${args[1]}, ${args[2]}>`,
        child,
        interface: ServiceInterfaces.DictionaryComponent
      };
    }

    if (component.match(SingleComponentPattern)) {
      return {
        type: 'appliedToInterface',
        parameterName: (...args) => `${ServiceInterfaces.SingleComponent}<${args[0]}, ${args[1]}, ${args[2]}>`,
        interface: ServiceInterfaces.SingleComponent,
        child: ref.properties!.data
      };
    }

    const itemSet = component.match(ItemComponentSetPattern);
    if (itemSet) {
      const key = TypeResolver.dictionaryKey(itemSet[1] as any);
      return {
        type: 'appliedToInterface',
        parameterName: (...args) => `${ServiceInterfaces.ItemComponentSet}<${key}, ${args[0]}>`,
        interface: ServiceInterfaces.ItemComponentSet,
        child: null
      };
    }

    if (component.match(DestinyVendorItemComponentSetPattern)) {
      return {
        type: 'appliedToInterface',
        parameterName: (...args) => `${ServiceInterfaces.VendorItemComponentSet}<${args[0]}>`,
        interface: ServiceInterfaces.VendorItemComponentSet,
        child: null
      };
    }

    if (component.match(BaseItemComponentSetPattern)) {
      return {
        type: 'appliedToInterface',
        parameterName: (...args) => `${ServiceInterfaces.BaseItemComponentSet}<${args[0]}>`,
        interface: ServiceInterfaces.BaseItemComponentSet,
        child: null
      };
    }

    if (data.hasConditionalComponents) {
      return {
        type: 'genericParams',
        interfaceName: `${componentName}<T extends readonly DestinyComponentType[]>`,
        parameterName: componentName + `<K>`,
        importName: componentName,
        fileName: `./models/${pathToDefinition}`,
        interfaces: [],
        additionalReferences: [DestinyComponentTypeEnumComponent]
      };
    }

    if (component === DestinyDefinitionModel) {
      return {
        type: 'appliedToInterface',
        parameterName: (...args) => `${ServiceInterfaces.DestinyDefinition}<AllManifestComponents[${args[0]}]>`,
        interface: ServiceInterfaces.DestinyDefinition,
        child: null
      };
    }

    return { type: 'normal', importName: componentName, fileName: `./models/${pathToDefinition}` };
  }
}
