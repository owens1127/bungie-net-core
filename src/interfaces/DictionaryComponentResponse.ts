import { DestinyComponentType } from '../models/Destiny/DestinyComponentType.js';
import { ResponseComponent } from './ResponseComponent.js';

export type DictionaryComponentResponse<
  I extends number | string,
  D,
  R extends string & DestinyComponentType,
  K extends readonly DestinyComponentType[]
> = ResponseComponent<K, R, Record<I, D>>;
