import { DestinyComponentType } from '../models/Destiny/DestinyComponentType.js';
import { DictionaryComponentResponse } from './DictionaryComponentResponse.js';
import { DestinyItemComponent } from '../models/Destiny/Entities/Items/DestinyItemComponent.js';
import { DestinyItemInstanceComponent } from '../models/Destiny/Entities/Items/DestinyItemInstanceComponent.js';
import { DestinyItemRenderComponent } from '../models/Destiny/Entities/Items/DestinyItemRenderComponent.js';
import { DestinyItemStatsComponent } from '../models/Destiny/Entities/Items/DestinyItemStatsComponent.js';
import { DestinyItemSocketsComponent } from '../models/Destiny/Entities/Items/DestinyItemSocketsComponent.js';
import { DestinyItemReusablePlugsComponent } from '../models/Destiny/Components/Items/DestinyItemReusablePlugsComponent.js';
import { DestinyItemPlugObjectivesComponent } from '../models/Destiny/Components/Items/DestinyItemPlugObjectivesComponent.js';
import { DestinyItemTalentGridComponent } from '../models/Destiny/Entities/Items/DestinyItemTalentGridComponent.js';
import { DestinyItemPlugComponent } from '../models/Destiny/Components/Items/DestinyItemPlugComponent.js';
import { DestinyItemObjectivesComponent } from '../models/Destiny/Entities/Items/DestinyItemObjectivesComponent.js';
import { DestinyItemPerksComponent } from '../models/Destiny/Entities/Items/DestinyItemPerksComponent.js';

/** @see {@link https://bungie-net.github.io/#/components/schemas/DestinyVendorItemComponentSetOfint32} */

export interface DestinyVendorItemComponentSet<K extends readonly DestinyComponentType[]> {
  readonly itemComponents: DictionaryComponentResponse<number, DestinyItemComponent, 'ItemCommonData', K>;
  readonly instances: DictionaryComponentResponse<number, DestinyItemInstanceComponent, 'ItemInstances', K>;
  readonly renderData: DictionaryComponentResponse<number, DestinyItemRenderComponent, 'ItemRenderData', K>;
  readonly stats: DictionaryComponentResponse<number, DestinyItemStatsComponent, 'ItemStats', K>;
  readonly sockets: DictionaryComponentResponse<number, DestinyItemSocketsComponent, 'ItemSockets', K>;
  readonly reusablePlugs: DictionaryComponentResponse<
    number,
    DestinyItemReusablePlugsComponent,
    'ItemReusablePlugs',
    K
  >;
  readonly plugObjectives: DictionaryComponentResponse<
    number,
    DestinyItemPlugObjectivesComponent,
    'ItemPlugObjectives',
    K
  >;
  readonly talentGrids: DictionaryComponentResponse<number, DestinyItemTalentGridComponent, 'ItemTalentGrids', K>;
  readonly plugStates: DictionaryComponentResponse<number, DestinyItemPlugComponent, 'ItemPlugStates', K>;
  readonly objectives: DictionaryComponentResponse<number, DestinyItemObjectivesComponent, 'ItemObjectives', K>;
  readonly perks: DictionaryComponentResponse<number, DestinyItemPerksComponent, 'ItemPerks', K>;
}
