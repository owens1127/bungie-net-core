import type {
  AllManifestComponents as AllDestinyManifestComponents,
  ManifestLanguage as DestinyManifestLanguage
} from './types.js';
export { getManifestComponentJSON as getDestinyManifestComponent } from './getManifestComponent.js';
export type { AllDestinyManifestComponents, DestinyManifestLanguage };
export type DestinyManifestComponent = keyof AllDestinyManifestComponents;
export type DestinyManifestDefinition<T extends DestinyManifestComponent> = AllDestinyManifestComponents[T];
