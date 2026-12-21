import { OpenAPIObject, OperationObject, PathItemObject } from 'openapi3-ts';
import _ from 'underscore';

export type HttpMethod = 'get' | 'post';

/** One documented route and its single HTTP method. */
export class Operation {
  constructor(readonly route: string, readonly item: PathItemObject) {}

  /** The first tag, with the spec's blank tag renamed Core. */
  get tag(): string {
    return Operation.tagsOf(this.item).values().next().value as string;
  }

  get summary(): string {
    return this.item.summary!;
  }

  /** The operation name without its service, e.g. GetProfile. */
  get name(): string {
    return _.last(this.summary.split('.'))!;
  }

  /** The operation name as a function, e.g. getProfile. */
  get functionName(): string {
    return this.name[0].toLowerCase() + this.name.substring(1);
  }

  /** Service-qualified name, e.g. Destiny2.getProfile. */
  get key(): string {
    return `${this.tag}.${this.functionName}`;
  }

  get method(): HttpMethod {
    return this.item.get ? 'get' : 'post';
  }

  get definition(): OperationObject {
    return (this.item.get ?? this.item.post)!;
  }

  static tagsOf(item: PathItemObject): Set<string> {
    const tags = new Set<string>(_.compact([item.get?.tags, item.post?.tags]).flat());
    if (tags.has('')) {
      tags.delete('');
      tags.add('Core');
    }
    return tags;
  }
}

/** Every documented operation, grouped by service tag. */
export class OperationCatalog {
  readonly operations: Operation[];

  constructor(doc: OpenAPIObject) {
    this.operations = (_.pairs(doc.paths) as [string, PathItemObject][]).map(
      ([route, item]) => new Operation(route, item)
    );
  }

  byTag(): Record<string, Operation[]> {
    return _.groupBy(this.operations, operation => operation.tag);
  }
}
