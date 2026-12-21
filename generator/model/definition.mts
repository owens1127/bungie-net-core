import { ReferenceObject, SchemaObject } from 'openapi3-ts';

type DefinitionType = 'primitive' | 'normal' | 'genericParams' | 'appliedToInterface' | 'enum';

/** A schema from the spec together with where and how it is emitted. */
export interface DefinitionObject<T extends DefinitionType = 'normal' | 'genericParams' | 'enum'> {
  component: string;
  ref: SchemaObject;
  module: T extends 'primitive'
    ? {
        type: 'primitive';
      }
    : T extends 'normal'
    ? {
        type: 'normal';
        importName: string;
        fileName: string;
      }
    : T extends 'enum'
    ? {
        type: 'enum';
        importName: string;
        fileName: string;
        enumFile: string;
      }
    : T extends 'genericParams'
    ? {
        type: 'genericParams';
        interfaceName: string;
        parameterName: string;
        importName: string;
        fileName: string;
        interfaces: ServiceInterfaces[];
        additionalReferences: string[];
      }
    : {
        type: 'appliedToInterface';
        parameterName: (...args: string[]) => string;
        child: SchemaObject | ReferenceObject | null;
        interface: ServiceInterfaces;
      };
  data: {
    manifest?: string;
    hasConditionalComponents?: boolean;
  };
}

/** The hand-written interfaces in src/interfaces that generated types are applied to. */
export enum ServiceInterfaces {
  BungieResponse = 'BungieNetResponse',
  DictionaryComponent = 'DictionaryComponentResponse',
  SingleComponent = 'SingleComponentResponse',
  ItemComponentSet = 'DestinyItemComponentSet',
  VendorItemComponentSet = 'DestinyVendorItemComponentSet',
  BaseItemComponentSet = 'DestinyBaseItemComponentSet',
  ResponseComponent = 'ResponseComponent',
  DestinyDefinition = 'DestinyDefinition'
}

export const DictionaryComponentPattern = /DictionaryComponentResponseOf(\w+)And(\w+)$/;
export const SingleComponentPattern = /SingleComponentResponseOf(\w+)/;
export const ItemComponentSetPattern = /DestinyItemComponentSetOf(\w+)/;
export const DestinyVendorItemComponentSetPattern = /DestinyVendorItemComponentSetOf(\w+)/;
export const BaseItemComponentSetPattern = /DestinyBaseItemComponentSetOf(\w+)/;

export const DestinyComponentTypeEnumComponent = '#/components/schemas/Destiny.DestinyComponentType';
export const DestinyDefinitionModel = '#/components/schemas/Destiny.Definitions.DestinyDefinition';
