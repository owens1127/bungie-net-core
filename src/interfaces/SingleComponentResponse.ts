import { DestinyComponentType } from '../models/Destiny/DestinyComponentType.js';
import { ResponseComponent } from './ResponseComponent.js';

export type SingleComponentResponse<
  T,
  R extends string & DestinyComponentType,
  K extends readonly DestinyComponentType[]
> = ResponseComponent<K, R, T>;
