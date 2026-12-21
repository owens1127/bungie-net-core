import { DestinyComponentType } from '../models/Destiny/DestinyComponentType.js';
import { DictionaryComponentResponse } from './DictionaryComponentResponse.js';
import { DestinyItemObjectivesComponent } from '../models/Destiny/Entities/Items/DestinyItemObjectivesComponent.js';
import { DestinyItemPerksComponent } from '../models/Destiny/Entities/Items/DestinyItemPerksComponent.js';

export interface DestinyBaseItemComponentSet<T extends readonly DestinyComponentType[]> {
  readonly objectives: DictionaryComponentResponse<number, DestinyItemObjectivesComponent, 'ItemObjectives', T>;
  readonly perks: DictionaryComponentResponse<number, DestinyItemPerksComponent, 'ItemPerks', T>;
}
