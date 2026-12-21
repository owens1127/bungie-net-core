# Where this library differs from the Bungie spec
Generated from `generator/overrides.mts`, `generator/overrides.observed.json`, and spec 2.21.9. Do not edit by hand; add entries to the overrides files instead, each with evidence.
## OAuth scopes

The Bungie portal offers ordinary applications only these scopes (the scope checkboxes on the Bungie application portal, 2026-12-21, and live signed-in calls with every offered scope ticked). Endpoints that need any other scope are restricted.

- `ReadBasicUserProfile`
- `ReadDestinyInventoryAndVault`
- `ReadDestinyVendorsAndAdvisors`
- `MoveEquipDestinyItems`
- `AdminGroups`
- `ReadUserData`

## Restricted endpoints

Never usable by a third-party application. They are exported from `bungie-net-core/restricted/*`, not from the normal service entry points.

- `App.getBungieApplications` (Lists Bungie-created applications; it has no use for a third-party client.; evidence: https://github.com/Bungie-net/api (operation description))
- `Destiny2.awaGetActionToken` (scope: AdvancedWriteActions; Needs AdvancedWriteActions, which the Bungie application portal does not offer to third-party applications.)
- `Destiny2.awaInitializeRequest` (scope: AdvancedWriteActions; Needs AdvancedWriteActions, which the Bungie application portal does not offer to third-party applications.)
- `Destiny2.awaProvideAuthorizationResult` (Called by the Bungie Destiny app to approve or reject an advanced write action, not by third-party clients.; evidence: https://github.com/Bungie-net/api (operation description))
- `Destiny2.insertSocketPlug` (scope: AdvancedWriteActions; Third-party apps cannot spend currencies on socket actions. Use insertSocketPlugFree.; evidence: https://github.com/Bungie-net/api#readme)
- `Destiny2.reportOffensivePostGameCarnageReportPlayer` (scope: BnetWrite; Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.)
- `Fireteam.getClanFireteam` (scope: ReadGroups; Needs ReadGroups, which the Bungie application portal does not offer to third-party applications.)
- `Fireteam.getMyClanFireteams` (scope: ReadGroups; Needs ReadGroups, which the Bungie application portal does not offer to third-party applications.)
- `GroupV2.getRecommendedGroups` (scope: ReadGroups; Needs ReadGroups, which the Bungie application portal does not offer to third-party applications.)
- `Social.acceptFriendRequest` (scope: BnetWrite; Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.)
- `Social.declineFriendRequest` (scope: BnetWrite; Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.)
- `Social.issueFriendRequest` (scope: BnetWrite; Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.)
- `Social.removeFriend` (scope: BnetWrite; Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.)
- `Social.removeFriendRequest` (scope: BnetWrite; Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.applyMissingPartnerOffersWithoutClaim` (scope: PartnerOfferGrant; Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.claimPartnerOffer` (scope: PartnerOfferGrant; Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.forceDropsRepair` (scope: PartnerOfferGrant; Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.getBungieRewardsForPlatformUser` (scope: ReadAndApplyTokens; Needs ReadAndApplyTokens, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.getBungieRewardsForUser` (scope: ReadAndApplyTokens; Needs ReadAndApplyTokens, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.getPartnerOfferSkuHistory` (scope: PartnerOfferGrant; Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.)
- `Tokens.getPartnerRewardHistory` (scope: PartnerOfferGrant; Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.)

## Preview endpoints

Bungie marks these as beta; the contract may change without notice.

- `Destiny2.getClanAggregateStats`
- `Destiny2.getClanLeaderboards`
- `Destiny2.getLeaderboards`
- `Destiny2.getLeaderboardsForCharacter`
- `Destiny2.getPublicVendors`
- `Destiny2.insertSocketPlugFree` (scope: MoveEquipDestinyItems)

## Disabled endpoints

Documented in the spec, but Bungie answers SystemDisabled. They are marked deprecated.

- `CommunityContent.getCommunityContent` (Bungie answers SystemDisabled; the route is documented but switched off.; evidence: live probe with an API key, 2026-12-21)
- `Fireteam.getActivePrivateClanFireteamCount` (scope: ReadGroups; Bungie answers SystemDisabled; the route is documented but switched off.; evidence: live probe with an API key, 2026-12-21)
- `Fireteam.getAvailableClanFireteams` (scope: ReadGroups; Bungie answers SystemDisabled; the route is documented but switched off.; evidence: live probe with an API key, 2026-12-21)
- `Fireteam.searchPublicAvailableClanFireteams` (scope: ReadGroups; Bungie answers SystemDisabled; the route is documented but switched off.; evidence: live probe with an API key, 2026-12-21)
- `Forum.getRecruitmentThreadSummaries` (Bungie answers SystemDisabled; the route is documented but switched off.; evidence: live payload probe with an API key, 2026-12-21)

## Obsolete endpoints

Bungie says not to use these.

- `User.searchByGlobalNamePrefix`

## Host overrides

Routes the spec places on the wrong host.

- routes containing `/Stats/PostGameCarnageReport/` use `https://stats.bungie.net/Platform` (https://github.com/Bungie-net/api/issues/853)

## Parameter location overrides

Parameters the spec documents in the wrong location.

- `currentpage` is a query parameter (https://github.com/Bungie-net/api/pull/1718)

## Property type overrides

Properties whose type the spec states wrongly.

- `Content.ContentItemPublicContract.properties` (The spec types every value as object; live content items carry strings, and the spec description itself says "Anything Goes" (Content.getContentById, Trending.getTrendingEntryDetail).)
- `responses:IReadOnlyCollectionOfContentItemPublicContract.Response` (Content.searchHelpArticles answers an array of content items; the spec says object.)

## Optional properties

Documented as always present, but Bungie omits or nulls them. Any property whose spec description contains the word "null" is also generated as optional.

- `itemCategoryHashes` (https://github.com/Bungie-net/api/issues/1096)

## Corrections observed in live data

Applied to the spec before generation; see overrides.observed.json for the evidence behind each. 

- `Common.Models.CoreSetting` optional: childSettings, displayName, imagePath, summary.
- `Content.ContentItemPublicContract` optional: commentSummary.
- `Content.Models.ContentPreview` optional: setTag.
- `Content.Models.ContentTypeProperty` optional: childProperties, isImage, isVideo, maxHeight, maxWidth, minHeight, minWidth, propertySection, value.
- `Content.NewsArticleRssItem` optional: HtmlContent.
- `Content.NewsArticleRssResponse` optional: CategoryFilter.
- `Destiny.Artifacts.DestinyArtifactProfileScoped` optional: powerBonusProgression.
- `Destiny.Components.Collectibles.DestinyProfileCollectiblesComponent` optional: newnessFlaggedCollectibleHashes.
- `Destiny.Components.Craftables.DestinyCraftableSocketComponent` optional: plugs.
- `Destiny.Components.Items.DestinyItemPlugComponent` optional: enableFailIndexes, insertFailIndexes, plugObjectives.
- `Destiny.Components.Presentation.DestinyPresentationNodeComponent` optional: objective.
- `Destiny.Components.Records.DestinyRecordComponent` optional: intervalObjectives, objectives, rewardVisibilty.
- `Destiny.Definitions.Activities.DestinyActivityDifficultyTierCollectionDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivityFamilyDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivityInteractableDefinition` optional: entries. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivityLoadoutRestrictionDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivitySelectableSkull` undocumented: debugSelectableSkull: boolean.
- `Destiny.Definitions.Activities.DestinyActivitySelectableSkullCollectionDefinition` optional: selectionType. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivitySelectableSkullExclusionGroupDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivitySkullCategoryDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Activities.DestinyActivitySkullOption` optional: stringValue.
- `Destiny.Definitions.Activities.DestinyActivitySkullSubcategoryDefinition` optional: defaultSkullHashes. undocumented: blacklisted: boolean.
- `Destiny.Definitions.ActivityModifiers.DestinyActivityModifierDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Artifacts.DestinyArtifactDefinition` optional: translationBlock. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Artifacts.DestinyArtifactTierDefinition` optional: progressRequirementMessage.
- `Destiny.Definitions.BreakerTypes.DestinyBreakerTypeDefinition` undocumented: blacklisted: boolean, unlockHash: number.
- `Destiny.Definitions.Checklists.DestinyChecklistDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Collectibles.DestinyCollectibleAcquisitionBlock` undocumented: runOnlyAcquisitionRewardSite: boolean.
- `Destiny.Definitions.Collectibles.DestinyCollectibleDefinition` optional: presentationInfo. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Common.DestinyDisplayPropertiesDefinition` optional: description, highResIcon, icon, iconSequences, name.
- `Destiny.Definitions.Common.DestinyGlobalConstantsDefinition` undocumented: blacklisted: boolean, currentReleaseTraitHash: number, vanguardAlertsFireteamFinderActivityGraphRootNodeHash: number.
- `Destiny.Definitions.Common.DestinyPathfinderConstantsDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyActivityChallengeDefinition` undocumented: displayRewards: array:object, inhibitRewardsUnlockHash: number, rewardSiteHash: number.
- `Destiny.Definitions.DestinyActivityDefinition` optional: activityFamilyHashes, activityGraphList, activityLocationMappings, activityModeHashes, activityModeTypes, challenges, curatorBlockDefinition, durationEstimate, guidedGame, insertionPoints, loadouts, matchmaking, modifiers, optionalUnlockStrings, pgcrImage, playlistItems, releaseIcon, requirements, rewards, selectableSkullCollectionHashes, selectableSkullCollections, selectionScreenDisplayProperties, traitHashes. undocumented: blacklisted: boolean, completionUnlockHash: number, inheritFromFreeRoam: boolean, suppressOtherRewards: boolean.
- `Destiny.Definitions.DestinyActivityInsertionPointDefinition` undocumented: unlockHash: number.
- `Destiny.Definitions.DestinyActivityModeDefinition` optional: activityModeMappings, parentHashes. undocumented: blacklisted: boolean, supportsFeedFiltering: boolean, tier: number.
- `Destiny.Definitions.DestinyActivityPlaylistItemDefinition` undocumented: weight: number.
- `Destiny.Definitions.DestinyActivityRewardDefinition` optional: rewardText.
- `Destiny.Definitions.DestinyActivityRewardItem` undocumented: visibilityUnlockExpression: object.
- `Destiny.Definitions.DestinyActivityTypeDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyClassDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyDamageTypeDefinition` optional: color, transparentIconPath. undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyDestinationDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyDisplayCategoryDefinition` optional: displayStyleIdentifier.
- `Destiny.Definitions.DestinyEquipmentSlotDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyEquippingBlockDefinition` optional: uniqueLabel. undocumented: equippingSoundHash: number, hornSoundHash: number.
- `Destiny.Definitions.DestinyFactionDefinition` optional: tokenValues, vendors. undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyFactionVendorDefinition` optional: backgroundImagePath.
- `Destiny.Definitions.DestinyGenderDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyInventoryBucketDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyInventoryItemDefinition` optional: animations, backgroundColor, crafting, damageTypeHashes, damageTypes, displaySource, flavorText, iconWatermark, iconWatermarkFeatured, iconWatermarkShelved, investmentStats, itemTypeAndTierDisplayName, itemTypeDisplayName, links, perks, screenshot, secondaryIcon, secondaryOverlay, secondarySpecial, summary, tooltipNotifications, tooltipStyle, traitHashes, traitIds, uiItemDisplayStyle, value. undocumented: acquireRewardSiteHash: number, acquireUnlockHash: number, blacklisted: boolean.
- `Destiny.Definitions.DestinyItemActionBlockDefinition` optional: actionTypeLabel, overlayIcon, overlayScreenName, requiredLocation. undocumented: rewardItemHash: number, rewardSheetHash: number, rewardSiteHash: number.
- `Destiny.Definitions.DestinyItemCategoryDefinition` optional: itemTypeRegex, itemTypeRegexNot, originBucketIdentifier, plugCategoryIdentifier, traitId. undocumented: blacklisted: boolean, isPlug: boolean.
- `Destiny.Definitions.DestinyItemInventoryBlockDefinition` optional: expirationTooltip, expiredInActivityMessage, expiredInOrbitMessage, stackUniqueLabel, tierTypeName. undocumented: nonTransferrableOriginal: boolean.
- `Destiny.Definitions.DestinyItemObjectiveBlockDefinition` undocumented: completionRewardSiteHash: number, inhibitCompletionUnlockValueHash: number, isGlobalObjectiveItem: boolean, nextQuestStepRewardSiteHash: number, timestampUnlockValueHash: number, useOnObjectiveCompletion: boolean.
- `Destiny.Definitions.DestinyItemPreviewBlockDefinition` optional: derivedItemCategories.
- `Destiny.Definitions.DestinyItemSackBlockDefinition` optional: vendorSackType. undocumented: resolvedBitVectorUnlockValueHash: number, resolvedItemCountUnlockValueHash: number, rewardItemListHash: number, rollStateUnlockValueHash: number, seedUnlockValueHash: number.
- `Destiny.Definitions.DestinyItemSetBlockDefinition` undocumented: abandonmentUnlockHash: number, trackingUnlockValueHash: number.
- `Destiny.Definitions.DestinyItemSocketEntryDefinition` undocumented: overridesUiAppearance: boolean, preventInitializationWhenVersioning: boolean.
- `Destiny.Definitions.DestinyItemSocketEntryPlugItemRandomizedDefinition` optional: craftingRequirements. undocumented: alternateWeight: number, weight: number.
- `Destiny.Definitions.DestinyItemTalentGridBlockDefinition` optional: buildName, hudIcon, itemDetailString.
- `Destiny.Definitions.DestinyItemTranslationBlockDefinition` optional: weaponPatternIdentifier.
- `Destiny.Definitions.DestinyLocationDefinition` optional: locationReleases. undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyLocationReleaseDefinition` optional: largeTransparentIcon, mapIcon, smallTransparentIcon.
- `Destiny.Definitions.DestinyMaterialRequirementSetDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyMedalTierDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyObjectiveDefinition` undocumented: blacklisted: boolean, isDisplayOnlyObjective: boolean, unlockValueHash: number.
- `Destiny.Definitions.DestinyObjectiveStatEntryDefinition` optional: stat.
- `Destiny.Definitions.DestinyPlaceDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyProgressionDefinition` optional: color, rankIcon, rewardItems, source, steps. undocumented: blacklisted: boolean, currentResetCountUnlockValueHash: number, progressToNextStepScaling: number, storageMappingIndex: number.
- `Destiny.Definitions.DestinyProgressionDisplayPropertiesDefinition` optional: displayUnitsName, highResIcon, icon, iconSequences.
- `Destiny.Definitions.DestinyProgressionRewardItemQuantity` undocumented: itemClaimedUnlockHash: number.
- `Destiny.Definitions.DestinyProgressionStepDefinition` optional: icon, rewardItems.
- `Destiny.Definitions.DestinyRaceDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinySandboxPatternDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinySandboxPerkDefinition` optional: perkIdentifier. undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyStatDefinition` undocumented: blacklisted: boolean, interpolate: boolean.
- `Destiny.Definitions.DestinyStatGroupDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyUnlockDefinition` undocumented: blacklisted: boolean, scope: number, unlockType: number.
- `Destiny.Definitions.DestinyVendorActionDefinition` optional: icon.
- `Destiny.Definitions.DestinyVendorCategoryEntryDefinition` optional: displayTitle, overlay.
- `Destiny.Definitions.DestinyVendorDefinition` optional: buyString, groups, locations, sellString, vendorBanner, vendorIdentifier, vendorPortrait, vendorSubcategoryIdentifier. undocumented: blacklisted: boolean, unlockValueHash: number.
- `Destiny.Definitions.DestinyVendorDisplayPropertiesDefinition` optional: highResIcon, icon, iconSequences, largeIcon, largeTransparentIcon, mapIcon, originalIcon, smallTransparentIcon.
- `Destiny.Definitions.DestinyVendorGroupDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.DestinyVendorInteractionReplyDefinition` undocumented: rewardSiteHash: number.
- `Destiny.Definitions.DestinyVendorItemDefinition` undocumented: licenseUnlockHash: number, priceOverrideEnabled: boolean, rewardAdjustorPointerHash: number, seedOverride: number, weight: number.
- `Destiny.Definitions.DestinyVendorItemQuantity` undocumented: scalarDenominator: number.
- `Destiny.Definitions.DestinyVendorRequirementDisplayEntryDefinition` optional: icon.
- `Destiny.Definitions.Director.DestinyActivityGraphDefinition` undocumented: blacklisted: boolean, ignoreForMilestones: boolean, uiScreen: number.
- `Destiny.Definitions.Director.DestinyActivityGraphNodeDefinition` undocumented: uiActivityTypeOverrideHash: number, uiStyleHash: number.
- `Destiny.Definitions.EnergyTypes.DestinyEnergyTypeDefinition` optional: transparentIconPath. undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderActivityGraphDefinition` optional: color, relatedActivityHashes. undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderActivitySetDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderConstantsDefinition` undocumented: blacklisted: boolean, guardianOathConfirmedUnlockFlagHash: number.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderLabelDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderLabelGroupDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderOptionDefinition` optional: creatorSettings. undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderOptionGroupDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.FireteamFinder.DestinyFireteamFinderOptionSearcherSettings` optional: control.
- `Destiny.Definitions.GuardianRanks.DestinyGuardianRankConstantsDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.GuardianRanks.DestinyGuardianRankDefinition` optional: overlayImagePath, overlayMaskImagePath. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Inventory.DestinyIconDefinition` optional: background, foreground, highResForeground, secondaryBackground, specialBackground. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Inventory.DestinyItemFilterDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Items.DestinyDerivedItemCategoryDefinition` undocumented: categoryIndex: number.
- `Destiny.Definitions.Items.DestinyDerivedItemDefinition` optional: iconPath, itemDescription, itemDetail, itemName.
- `Destiny.Definitions.Items.DestinyEquipableItemSetDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Items.DestinyInventoryItemConstantsDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Items.DestinyItemPlugDefinition` undocumented: actionRewardItemOverrideHash: number, actionRewardSiteHash: number, applyStatsToSocketOwnerItem: boolean.
- `Destiny.Definitions.Items.DestinyItemTierTypeDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Items.DestinyParentItemOverride` optional: pipIcon.
- `Destiny.Definitions.Loadouts.DestinyLoadoutColorDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Loadouts.DestinyLoadoutConstantsDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Loadouts.DestinyLoadoutIconDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Loadouts.DestinyLoadoutNameDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Lore.DestinyLoreDefinition` optional: subtitle. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Metrics.DestinyMetricDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Milestones.DestinyMilestoneChallengeActivityDefinition` optional: phases.
- `Destiny.Definitions.Milestones.DestinyMilestoneChallengeActivityPhase` undocumented: phaseCompleteUnlockHash: number.
- `Destiny.Definitions.Milestones.DestinyMilestoneChallengeDefinition` undocumented: completeUnlockHash: number.
- `Destiny.Definitions.Milestones.DestinyMilestoneDefinition` optional: activities, displayPreference, friendlyName, image, quests, rewards, values, vendors, vendorsDisplayTitle. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Milestones.DestinyMilestoneQuestDefinition` optional: activities, overrideImage, questRewards. undocumented: trackingUnlockValueHash: number.
- `Destiny.Definitions.Milestones.DestinyMilestoneRewardEntryDefinition` undocumented: earnedUnlockHash: number, redeemedUnlockHash: number.
- `Destiny.Definitions.PowerCaps.DestinyPowerCapDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Presentation.DestinyPresentationNodeDefinition` optional: originalIcon, rootViewIcon. undocumented: blacklisted: boolean, categoryScoreUnlockValueHash: number.
- `Destiny.Definitions.Progression.DestinyProgressionLevelRequirementDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Records.DestinyRecordDefinition` optional: presentationInfo. undocumented: anyRewardHasConditionalVisibility: boolean, blacklisted: boolean.
- `Destiny.Definitions.Records.DestinyRecordExpirationBlock` optional: icon.
- `Destiny.Definitions.Records.DestinyRecordIntervalBlock` undocumented: isIntervalVersionedFromNormalRecord: boolean.
- `Destiny.Definitions.Records.DestinyRecordTitleBlock` optional: titlesByGender, titlesByGenderHash.
- `Destiny.Definitions.Records.SchemaRecordStateBlock` undocumented: claimedUnlockHash: number, completedCounterUnlockValueHash: number, completeUnlockHash: number.
- `Destiny.Definitions.Reporting.DestinyReportReasonCategoryDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Seasons.DestinyEventCardDefinition` optional: color, images, linkRedirectPath. undocumented: blacklisted: boolean, endTimeOverrideUnlockValueHash: number, ownershipUnlockFlagHash: number, uiThemeHash: number.
- `Destiny.Definitions.Seasons.DestinyEventCardImages` optional: cardCompleteImagePath, cardCompleteWrapImagePath, cardIncompleteImagePath, progressIconImagePath, unownedCardSleeveImagePath, unownedCardSleeveWrapImagePath.
- `Destiny.Definitions.Seasons.DestinySeasonDefinition` optional: acts, backgroundImagePath, preview. undocumented: blacklisted: boolean, seasonPassUnlockHash: number, startTimeInSeconds: string.
- `Destiny.Definitions.Seasons.DestinySeasonPassDefinition` optional: color, images, linkRedirectPath. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Seasons.DestinySeasonPassReference` undocumented: ownershipUnlockFlagHash: number, seasonPassStartTime: string.
- `Destiny.Definitions.Seasons.DestinySeasonPreviewDefinition` optional: videoLink.
- `Destiny.Definitions.Social.DestinySocialCommendationDefinition` optional: cardImagePath, color. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Social.DestinySocialCommendationNodeDefinition` optional: childCommendationHashes, childCommendationNodeHashes, color, displayProperties, tintedIcon. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Sockets.DestinyInsertPlugActionDefinition` undocumented: actionSoundHash: number, isPositiveAction: boolean.
- `Destiny.Definitions.Sockets.DestinyPlugSetDefinition` optional: displayProperties. undocumented: blacklisted: boolean.
- `Destiny.Definitions.Sockets.DestinyPlugWhitelistEntryDefinition` optional: reinitializationPossiblePlugHashes.
- `Destiny.Definitions.Sockets.DestinySocketCategoryDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Sockets.DestinySocketTypeDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Traits.DestinyTraitDefinition` undocumented: blacklisted: boolean.
- `Destiny.Definitions.Vendors.DestinyVendorLocationDefinition` optional: backgroundImagePath.
- `Destiny.DestinyActivity` optional: booleanActivityOptions, challenges, modifierHashes.
- `Destiny.DestinyActivityDifficultyTierComponent` undocumented: isEnabled: boolean.
- `Destiny.DestinyActivityTreeChildSortMode` unlisted enum values: 3.
- `Destiny.DestinyActivityTreeType` unlisted enum values: 5, 6.
- `Destiny.DestinyProgression` optional: rewardItemSocketOverrideStates, rewardItemStates, seasonResets.
- `Destiny.Entities.Characters.DestinyCharacterActivitiesComponent` optional: currentActivityModeHashes, currentActivityModeTypes.
- `Destiny.Entities.Items.DestinyItemComponent` optional: itemValueVisibility, metricObjective, tooltipNotificationIndexes. undocumented: dismantlePermission: number.
- `Destiny.Entities.Items.DestinyItemInstanceComponent` optional: energy, primaryStat.
- `Destiny.Entities.Items.DestinyItemObjectivesComponent` optional: flavorObjective.
- `Destiny.Entities.Items.DestinyItemSocketState` optional: enableFailIndexes.
- `Destiny.HistoricalStats.Definitions.DestinyActivityModeType` unlisted enum values: 94.
- `Destiny.HistoricalStats.Definitions.DestinyHistoricalStatsDefinition` optional: iconImage, statDescription, statNameAbbr. undocumented: bestActivityIdPropertyName: string, contentIconOverrideId: string, hash: number, hashSigned: number, medalTierIdentifier: string.
- `Destiny.HistoricalStats.DestinyActivityHistoryResults` optional: activities.
- `Destiny.HistoricalStats.DestinyAggregateActivityResults` optional: activities.
- `Destiny.HistoricalStats.DestinyHistoricalStatsByPeriod` optional: allTime, allTimeTier1, allTimeTier2, allTimeTier3, daily, monthly.
- `Destiny.HistoricalStats.DestinyHistoricalStatsValue` optional: pga, statId, weighted.
- `Destiny.HistoricalStats.DestinyHistoricalWeaponStatsData` optional: weapons.
- `Destiny.HistoricalStats.DestinyPlayer` optional: bungieNetUserInfo.
- `Destiny.HistoricalStats.DestinyPostGameCarnageReportData` optional: selectedSkullHashes.
- `Destiny.HistoricalStats.DestinyPostGameCarnageReportExtendedData` optional: weapons.
- `Destiny.Milestones.DestinyMilestone` optional: activities, availableQuests, rewards, values, vendorHashes, vendors.
- `Destiny.Milestones.DestinyMilestoneChallengeActivity` optional: booleanActivityOptions.
- `Destiny.Milestones.DestinyMilestoneQuest` optional: activity, challenges.
- `Destiny.Milestones.DestinyPublicMilestone` optional: activities, availableQuests, vendorHashes, vendors.
- `Destiny.Milestones.DestinyPublicMilestoneChallengeActivity` optional: booleanActivityOptions.
- `Destiny.Milestones.DestinyPublicMilestoneQuest` optional: activity, challenges.
- `Destiny.Misc.DestinyColor` undocumented: colorHash: number.
- `Destiny.Progression.DestinyFactionProgression` optional: rewardItemSocketOverrideStates, rewardItemStates, seasonResets.
- `Destiny.Responses.DestinyCharacterResponse` optional: itemComponents.
- `Destiny.Responses.DestinyLinkedProfilesResponse` optional: bnetMembership.
- `Destiny.Responses.DestinyProfileResponse` optional: characterUninstancedItemComponents, itemComponents.
- `Destiny.Responses.DestinyProfileUserInfoCard` optional: displayName, iconPath, platformSilver, supplementalDisplayName.
- `Destiny.Sockets.DestinyItemPlug` optional: enableFailIndexes, insertFailIndexes, plugObjectives.
- `Destiny.Sockets.DestinyItemPlugBase` optional: enableFailIndexes, insertFailIndexes.
- `DestinyInventoryItemLiteDefinition` manifest table typed as a subset of DestinyInventoryItemDefinition (15 required, 24 optional properties).
- `DictionaryComponentResponseOfint64AndDestinyCurrenciesComponent` optional: data.
- `Forum.PostResponse` optional: thumbnail. undocumented: actualParentPostId: string, archivedLastReplyDate: string, authorMembershipId: string, awaitingApproval: boolean, body: string, category: number, creationDate: string, downvotes: number, editCount: number, editorMembershipId: string, flags: number, forumId: number, isGroupPrivate: boolean, isTopicBanned: boolean, lastModified: string, lastReplyDate: string, lastReplyId: string, lockedForReplies: boolean, metadata: string, parentAuthorId: string, parentPostId: string, pinned: number, playerSupportFlags: number, postId: string, rating: number, ratingCount: number, ratingScore: number, replyCount: number, subject: string, tags: array:string, threadDepth: number, topicAuthorId: string, topicId: string, topicReplyCount: number, upvotes: number, urlLinkOrImage: string.
- `Forum.PostSearchResponse` optional: replacementContinuationToken.
- `GroupsV2.GetGroupsForMemberResponse` optional: replacementContinuationToken.
- `GroupsV2.GroupMember` optional: bungieNetUserInfo.
- `GroupsV2.GroupNameSearchRequest` optional: groupType.
- `GroupsV2.GroupPotentialMembershipSearchResponse` optional: replacementContinuationToken.
- `GroupsV2.GroupQuery` optional: creationDate, currentPage, groupType, itemsPerPage, localeFilter, name, requestContinuationToken, sortBy, tagText.
- `GroupsV2.GroupResponse` optional: parentGroup.
- `GroupsV2.GroupSearchResponse` optional: replacementContinuationToken.
- `GroupsV2.GroupUserInfoCard` optional: displayName, LastSeenDisplayName, supplementalDisplayName.
- `GroupsV2.GroupV2Card` optional: clanInfo, motto.
- `Queries.PagedQuery` optional: requestContinuationToken. undocumented: contentType: string, creationDate: number, groupType: number, localeFilter: string, name: string, searchText: string, sortBy: number, tag: string, tags: array:string, cTypes: array:string.
- `responses:boolean` optional: DetailedErrorTrace.
- `responses:CEDictionaryOfBungieCredentialTypeAndstring` optional: DetailedErrorTrace.
- `responses:CEDictionaryOfstringAndstring` optional: DetailedErrorTrace.
- `responses:CEListOfGlobalAlert` optional: DetailedErrorTrace.
- `responses:CEListOfGroupOptionalConversation` optional: DetailedErrorTrace.
- `responses:Common.Models.CoreSettingsConfiguration` optional: DetailedErrorTrace.
- `responses:Config.ClanBanner.ClanBannerSource` optional: DetailedErrorTrace.
- `responses:Content.ContentItemPublicContract` optional: DetailedErrorTrace.
- `responses:Content.Models.ContentTypeDescription` optional: DetailedErrorTrace, Response.
- `responses:Content.NewsArticleRssResponse` optional: DetailedErrorTrace.
- `responses:Destiny.Config.DestinyManifest` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyActivityHistoryResults` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyAggregateActivityResults` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyHistoricalStatsAccountResult` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyHistoricalStatsResults` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyHistoricalWeaponStatsData` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyLeaderboardResults` optional: DetailedErrorTrace.
- `responses:Destiny.HistoricalStats.DestinyPostGameCarnageReportData` optional: DetailedErrorTrace.
- `responses:Destiny.Milestones.DestinyMilestone` optional: DetailedErrorTrace.
- `responses:Destiny.Milestones.DestinyMilestoneContent` optional: DetailedErrorTrace, Response.
- `responses:Destiny.Responses.DestinyCharacterResponse` optional: DetailedErrorTrace.
- `responses:Destiny.Responses.DestinyItemResponse` optional: DetailedErrorTrace.
- `responses:Destiny.Responses.DestinyLinkedProfilesResponse` optional: DetailedErrorTrace.
- `responses:Destiny.Responses.DestinyProfileResponse` optional: DetailedErrorTrace.
- `responses:Destiny.Responses.DestinyPublicVendorsResponse` optional: DetailedErrorTrace.
- `responses:DictionaryOfint32Andstring` optional: DetailedErrorTrace.
- `responses:DictionaryOfstringAndBungieRewardDisplay` optional: DetailedErrorTrace.
- `responses:DictionaryOfstringAndCoreSystem` optional: DetailedErrorTrace.
- `responses:DictionaryOfuint32AndDestinyPublicMilestone` optional: DetailedErrorTrace.
- `responses:Forum.PostSearchResponse` optional: DetailedErrorTrace.
- `responses:GroupsV2.GetGroupsForMemberResponse` optional: DetailedErrorTrace.
- `responses:GroupsV2.GroupPotentialMembershipSearchResponse` optional: DetailedErrorTrace.
- `responses:GroupsV2.GroupResponse` optional: DetailedErrorTrace.
- `responses:GroupsV2.GroupSearchResponse` optional: DetailedErrorTrace.
- `responses:IReadOnlyCollectionOfContentItemPublicContract` optional: DetailedErrorTrace.
- `responses:ListOfDestinyClanAggregateStat` optional: DetailedErrorTrace.
- `responses:ListOfGroupTheme` optional: DetailedErrorTrace.
- `responses:ListOfUserTheme` optional: DetailedErrorTrace.
- `responses:ReadOnlyDictionaryOfstringAndDestinyHistoricalStatsDefinition` optional: DetailedErrorTrace.
- `responses:SearchResultOfContentItemPublicContract` optional: DetailedErrorTrace.
- `responses:SearchResultOfGroupMember` optional: DetailedErrorTrace.
- `responses:SearchResultOfTrendingEntry` optional: DetailedErrorTrace.
- `responses:Social.Friends.BungieFriendListResponse` optional: DetailedErrorTrace.
- `responses:Social.Friends.BungieFriendRequestListResponse` optional: DetailedErrorTrace.
- `responses:Trending.TrendingCategories` optional: DetailedErrorTrace.
- `responses:Trending.TrendingDetail` optional: DetailedErrorTrace.
- `responses:User.GeneralUser` optional: DetailedErrorTrace.
- `responses:User.UserMembershipData` optional: DetailedErrorTrace.
- `responses:User.UserSearchResponse` optional: DetailedErrorTrace.
- `SearchResultOfContentItemPublicContract` optional: replacementContinuationToken.
- `SearchResultOfGroupMember` optional: replacementContinuationToken.
- `SearchResultOfTrendingEntry` optional: replacementContinuationToken.
- `SingleComponentResponseOfDestinyInventoryComponent` optional: data.
- `SingleComponentResponseOfDestinyPlatformSilverComponent` optional: data.
- `SingleComponentResponseOfDestinyProfileTransitoryComponent` optional: data.
- `SingleComponentResponseOfDestinyVendorReceiptsComponent` optional: data.
- `Tokens.BungieRewardDisplay` optional: ObjectiveDisplayProperties.
- `Tokens.RewardAvailabilityModel` optional: DecryptedToken.
- `Trending.TrendingDetail` optional: creation, destinyActivity, destinyItem, destinyRitual, support.
- `Trending.TrendingEntry` optional: featureImage, items, mp4Video, webmVideo.
- `User.ExactSearchRequest` optional: displayNameCode.
- `User.GeneralUser` optional: blizzardDisplayName, cachedBungieGlobalDisplayName, context, egsDisplayName, fbDisplayName, normalizedName, profilePictureWidePath, psnDisplayName, stadiaDisplayName, steamDisplayName, twitchDisplayName, xboxDisplayName.
- `User.UserInfoCard` optional: applicableMembershipTypes, bungieGlobalDisplayName, displayName, iconPath, supplementalDisplayName.
- `User.UserMembershipData` optional: bungieNetUser.
- `User.UserSearchPrefixRequest` optional: displayNamePrefix.
- `User.Models.GetCredentialTypesForAccountResponse` optional: credentialAsString.

## Endpoint classification overrides

Classified differently from what the spec scopes imply.

- `App.GetApplicationApiUsage`: undefined. Needs ReadUserData, but answered InsufficientPrivileges when signed in with the account that holds the application credentials, so something more is required. (live signed-in capture, 2026-12-21)
- `Forum.GetRecruitmentThreadSummaries`: disabled. Bungie answers SystemDisabled; the route is documented but switched off. (live payload probe with an API key, 2026-12-21)
- `CommunityContent.GetCommunityContent`: disabled. Bungie answers SystemDisabled; the route is documented but switched off. (live probe with an API key, 2026-12-21)
- `Fireteam.GetActivePrivateClanFireteamCount`: disabled. Bungie answers SystemDisabled; the route is documented but switched off. (live probe with an API key, 2026-12-21)
- `Fireteam.GetAvailableClanFireteams`: disabled. Bungie answers SystemDisabled; the route is documented but switched off. (live probe with an API key, 2026-12-21)
- `Fireteam.SearchPublicAvailableClanFireteams`: disabled. Bungie answers SystemDisabled; the route is documented but switched off. (live probe with an API key, 2026-12-21)
- `User.GetCredentialTypesForTargetAccount`: scoped. The spec lists no scope, but Bungie answers WebAuthRequired to a call made with only an API key. (live capture of 11 accounts with an API key, 2026-12-21)
- `GroupV2.AbdicateFoundership`: scoped. The spec lists no scope, but the operation is founder-only, so it needs a signed-in user. Not called live because it writes. (operation description in the spec; not exercised live)
- `GroupV2.RecoverGroupForFounder`: scoped. The spec lists no scope, but the operation is founder-only, so it needs a signed-in user. Not called live because it writes. (operation description in the spec; not exercised live)
- `Destiny2.AwaProvideAuthorizationResult`: restricted. Called by the Bungie Destiny app to approve or reject an advanced write action, not by third-party clients. (https://github.com/Bungie-net/api (operation description))
- `App.GetBungieApplications`: restricted. Lists Bungie-created applications; it has no use for a third-party client. (https://github.com/Bungie-net/api (operation description))
- `Destiny2.InsertSocketPlug`: restricted. Third-party apps cannot spend currencies on socket actions. Use insertSocketPlugFree. (https://github.com/Bungie-net/api#readme)

## Generated source patches

Text edits applied to generated files.

- `src/models/Destiny/Responses/DestinyItemChangeResponse.ts`: `readonly item: DestinyItemResponse` becomes `readonly item: DestinyItemResponse<["ItemCommonData", "ItemInstances", "ItemObjectives", "ItemPerks",  "ItemReusablePlugs", "ItemSockets", "ItemPlugObjectives"]>` (The spec does not say which components this response populates; it matches the item components requested by getItem.)
- `src/endpoints/Destiny2.ts`: `entityType: string` becomes `entityType: T` (getDestinyEntityDefinition is generic over the manifest table; the spec types the parameter as a plain string.)

## Routes the bungie.net site calls that the spec does not document

The bungie.net web app calls 295 routes that are not in the spec, found by reading its published JavaScript (the full inventory, with every probe answer, is generator/overrides.hidden-routes.json). 199 have a generated client under `bungie-net-core/undocumented/<Service>` with unnamed positional path parameters; where a live response was captured the response is typed, and otherwise it is unknown. What they need: web-session 110, user-auth 42, key-only 34, signed-in 12, oauth-denied 1. Each function's JSDoc and `endpointMeta` say which. None is supported, and Bungie can change or remove any of them without notice. Routes that need only an API key:

- `Activity.CaptureActivity` `POST /Activity/Capture/Activity/{}/` (Success)
- `Activity.GetApplicationActivityForUser` `GET /Activity/User/{}/Activities/Application/{}/` (ParameterNotFound)
- `Activity.GetEntitiesFollowedByUserV2` `GET /Activity/User/{}/Following/V2/{}/{}/` (Success)
- `Activity.GetFollowersOfTag` `GET /Activity/Tag/Followers/` (ActivitySearchInvalidParameters)
- `Activity.GetFollowersOfUser` `GET /Activity/User/{}/Followers/` (Success)
- `Activity.GetForumActivityForUser` `GET /Activity/User/{}/Activities/Forums/` (ParameterNotFound)
- `Activity.GetForumActivityForUserV2` `GET /Activity/User/{}/Activities/ForumsV2/` (ParameterNotFound)
- `Activity.GetLikeAndShareActivityForUser` `GET /Activity/User/{}/Activities/LikesAndShares/` (ParameterNotFound)
- `Activity.GetLikeAndShareActivityForUserV2` `GET /Activity/User/{}/Activities/LikesAndSharesV2/` (ParameterNotFound)
- `Activity.GetLikeShareAndForumActivityForUser` `GET /Activity/User/{}/Activities/LikeShareAndForum/` (ParameterNotFound)
- `Activity.GetUsersFollowedByCurrentUser` `GET /Activity/Following/Users/` (Success)
- `App.AppCloudDump` `GET /App/AppCloudDump/` (Success)
- `App.ApplicationSearch` `POST /App/Search/` (Success)
- `App.GetAccessTokensFromCode` `POST /App/GetAccessTokensFromCode/` (ParameterNotFound)
- `App.GetAccessTokensFromRefreshToken` `POST /App/GetAccessTokensFromRefreshToken/` (ParameterNotFound)
- `App.GetApplication` `GET /App/Application/{}/` (Success)
- `App.GetApplicationByApiKeyId` `GET /App/GetApplicationByApiKeyId/{}/` (NotFound)
- `App.GetApplicationDeviceTypeByApiKey` `GET /App/GetApplicationDeviceTypeByApiKey/{}/` (Success)
- `Content.GetNews` `GET /Content/Site/News/{}/{}/` (Success)
- `Destiny2.GetDestinyLiveTileContentItems` `GET /Destiny2/LiveTiles/` (Success)
- `Destiny2.GetProfileInternal` `GET /Destiny2/{}/ProfileInternal/{}/` (ParameterInvalidRange)
- `Destiny2.SearchDestinyPlayer` `GET /Destiny2/SearchDestinyPlayer/{}/{}/` (Success)
- `ExternalSocial.GetAggregatedSocialFeed` `GET /ExternalSocial/GetAggregatedSocialFeed/{}/` (Success)
- `Forum.GetForumTagCountEstimate` `GET /Forum/GetForumTagCountEstimate/{}/` (TagInvalid)
- `Forum.GetPopularTags` `GET /Forum/GetPopularTags/` (ParameterNotFound)
- `Message.ReviewInvitation` `POST /Message/Invitations/{}/{}/{}/` (SystemDisabled)
- `PnP.KwsWebhook` `POST /PnP/KWS/Webhook/` (no status)
- `Renderer.ContentItemRenderableById` `GET /Renderer/ContentItemRenderableById/{}/` (ContentNotFound)
- `Renderer.ContentItemRenderableByTagAndType` `GET /Renderer/ContentItemRenderableByTagAndType/{}/{}/` (ContentNotFound)
- `Renderer.ServerLog` `POST /Renderer/ServerLog/` (Success)
- `User.CreateEmailUser` `POST /User/CreateEmailUser/` (ValidationMissingFieldError)
- `User.CreateUser` `POST /User/CreateUser/` (ValidationMissingFieldError)
- `User.UnsubscribeEmail` `POST /User/UnsubscribeEmail/` (EmailUnsubscribeFailNew)
- `User.ValidateEmail` `POST /User/ValidateEmail/` (UserEmailValidationUnknown)

## Undocumented routes with no generated client

Left out by undocumentedRoutePolicy in generator/overrides.mts (retired and broken routes answer an error to everyone; restricted routes answer InsufficientPrivileges to a signed-in session; unknown routes never answered; Admin routes are for Bungie staff.). 96 routes: 27 Admin routes are for Bungie staff, 20 answers as restricted, 4 answers as unknown, 37 answers as retired, 8 answers as broken.

## Known undocumented endpoints

Not in the spec and not generated.

- `POST /Destiny2/Actions/Items/DismantleItem/`: Not in the spec. Bungie staff said it does not work for any client. (https://github.com/Bungie-net/api/issues/1509)
