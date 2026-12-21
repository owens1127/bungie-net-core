import { DestinyComponentType } from '../models/Destiny/DestinyComponentType.js';
import { DictionaryComponentResponse } from './DictionaryComponentResponse.js';
import { DestinyItemInstanceComponent } from '../models/Destiny/Entities/Items/DestinyItemInstanceComponent.js';
import { DestinyItemRenderComponent } from '../models/Destiny/Entities/Items/DestinyItemRenderComponent.js';
import { DestinyItemSocketsComponent } from '../models/Destiny/Entities/Items/DestinyItemSocketsComponent.js';
import { DestinyItemStatsComponent } from '../models/Destiny/Entities/Items/DestinyItemStatsComponent.js';
import { DestinyItemReusablePlugsComponent } from '../models/Destiny/Components/Items/DestinyItemReusablePlugsComponent.js';
import { DestinyItemPlugObjectivesComponent } from '../models/Destiny/Components/Items/DestinyItemPlugObjectivesComponent.js';
import { DestinyItemTalentGridComponent } from '../models/Destiny/Entities/Items/DestinyItemTalentGridComponent.js';
import { DestinyItemPlugComponent } from '../models/Destiny/Components/Items/DestinyItemPlugComponent.js';
import { DestinyItemObjectivesComponent } from '../models/Destiny/Entities/Items/DestinyItemObjectivesComponent.js';
import { DestinyItemPerksComponent } from '../models/Destiny/Entities/Items/DestinyItemPerksComponent.js';

export interface DestinyItemComponentSet<I extends number | string, K extends readonly DestinyComponentType[]> {
  readonly instances: DictionaryComponentResponse<I, DestinyItemInstanceComponent, 'ItemInstances', K>;
  readonly renderData: DictionaryComponentResponse<I, DestinyItemRenderComponent, 'ItemRenderData', K>;
  readonly stats: DictionaryComponentResponse<I, DestinyItemStatsComponent, 'ItemStats', K>;
  readonly sockets: DictionaryComponentResponse<I, DestinyItemSocketsComponent, 'ItemSockets', K>;
  readonly reusablePlugs: DictionaryComponentResponse<I, DestinyItemReusablePlugsComponent, 'ItemReusablePlugs', K>;
  readonly plugObjectives: DictionaryComponentResponse<I, DestinyItemPlugObjectivesComponent, 'ItemPlugObjectives', K>;
  readonly talentGrids: DictionaryComponentResponse<I, DestinyItemTalentGridComponent, 'ItemTalentGrids', K>;
  readonly plugStates: DictionaryComponentResponse<I, DestinyItemPlugComponent, 'ItemPlugStates', K>;
  readonly objectives: DictionaryComponentResponse<I, DestinyItemObjectivesComponent, 'ItemObjectives', K>;
  readonly perks: DictionaryComponentResponse<I, DestinyItemPerksComponent, 'ItemPerks', K>;
}
