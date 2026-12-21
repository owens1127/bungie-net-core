import { SchemaObject } from 'openapi3-ts';
import _ from 'underscore';
import { DocComments } from '../emit/doc-comments.mjs';
import { ImportSet, ImportStatements } from '../emit/import-set.mjs';
import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { DefinitionObject } from '../model/definition.mjs';
import { PropertyOptionality } from '../types/property-optionality.mjs';
import { TypeResolver } from '../types/type-resolver.mjs';

const BITMASK_NOTE =
  'This enum represents a set of flags - use bitwise operators to check which of these match your value.';

/** Writes one file per spec schema: an interface, or an enum declaration plus its runtime constant. */
export class ModelGenerator {
  constructor(
    private readonly resolver: TypeResolver,
    private readonly optionality: PropertyOptionality,
    private readonly comments: DocComments,
    private readonly imports: ImportStatements,
    private readonly writer: SourceFileWriter,
    private readonly fileHeader: string
  ) {}

  generateFile(file: string, definitions: DefinitionObject[]): void {
    const imports = new ImportSet();
    const code = definitions.map(definition => this.generateDefinition(definition, imports));
    const contents =
      _.compact([this.fileHeader, this.imports.render(file, imports).join('\n'), code.join('\n\n')]).join('\n\n') +
      '\n';
    this.writer.writeTypeScript(`src/${file}`, contents);
  }

  private generateDefinition(definition: DefinitionObject, imports: ImportSet): string {
    return definition.ref.enum
      ? this.generateEnum(definition as DefinitionObject<'enum'>)
      : this.generateInterface(definition, imports);
  }

  /** Writes the runtime enum constant next to returning the declaration for the model file. */
  private generateEnum(definition: DefinitionObject<'enum'>): string {
    const { importName, enumFile } = definition.module;
    const values = (definition.ref['x-enum-values'] as SchemaObject[]).map(value => {
      const doc = value.description ? this.comments.block(value.description) + '\n' : '';
      return {
        constant: doc + `${value.identifier}: ${value.numericValue}`,
        member: doc + `${value.identifier} = ${value.numericValue}`,
        union: doc + `"${value.identifier}" | ${value.numericValue}`
      };
    });

    const docs = definition.ref.description ? [definition.ref.description] : [];
    if (definition.ref['x-enum-is-bitmask']) docs.push(BITMASK_NOTE);
    const docString = this.comments.block(docs.join('\n'), [this.comments.seeLink(definition.component)]);

    this.writer.writeTypeScript(
      `src/${enumFile}`,
      [docString, `export const ${importName} = {\n${values.map(v => v.constant).join(',\n')}\n} as const`].join('\n')
    );

    if (importName === 'DestinyComponentType') {
      return [docString, `export type ${importName} = \n${values.map(v => v.union).join(' |\n')}`].join('\n');
    }
    return [docString, `export declare enum ${importName} {\n${values.map(v => v.member).join(',\n')}}`].join('\n');
  }

  private generateInterface(definition: DefinitionObject, imports: ImportSet): string {
    if (definition.module.type === 'genericParams') {
      definition.module.interfaces.forEach(serviceInterface => imports.addInterface(serviceInterface));
      definition.module.additionalReferences.forEach(ref => this.resolver.resolve({ $ref: ref }, imports, null));
    }

    const fields = _.map(definition.ref.properties!, (schema: SchemaObject, name) => {
      let type = this.resolver.resolve(schema, imports);
      if (!definition.data.hasConditionalComponents && type.includes('<')) type = type.replace(/<.*>/, '');

      const docs = schema.description ? [schema.description] : [];
      if (schema['x-mapped-definition']) {
        const mapped = this.resolver.moduleOf(schema['x-mapped-definition'].$ref) as { importName: string };
        docs.push(`Mapped to ${mapped.importName} in the manifest.`);
      }
      if (schema['x-enum-is-bitmask']) docs.push(BITMASK_NOTE);
      const comment = docs.length ? this.comments.block(docs.join(' ')) + '\n' : '';
      return `${comment}readonly ${name}${this.optionality.isOptional(name, schema) ? '?' : ''}: ${type};`;
    });

    const docString = this.comments.block(_.compact([definition.ref.description ?? '']).join(' '), [
      this.comments.seeLink(definition.component)
    ]);
    const module = definition.module as DefinitionObject<'normal' | 'genericParams'>['module'];
    const name = module.type === 'normal' ? module.importName : module.interfaceName;

    return `${docString}\n\nexport interface ${name} {\n${this.comments.indent(fields.join('\n'), 1)}\n}`;
  }
}
