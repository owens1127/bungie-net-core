/**
 * This enum represents a set of flags - use bitwise operators to check which of
 * these match your value.
 * @see {@link https://bungie-net.github.io/#/components/schemas/Destiny.VendorItemStatus}
 */
export const VendorItemStatus = {
  Success: 0,
  NoInventorySpace: 1,
  NoFunds: 2,
  NoProgression: 4,
  NoUnlock: 8,
  NoQuantity: 16,
  OutsidePurchaseWindow: 32,
  NotAvailable: 64,
  UniquenessViolation: 128,
  UnknownError: 256,
  AlreadySelling: 512,
  Unsellable: 1024,
  SellingInhibited: 2048,
  /**
   * DEPRECATED - Owned items use the NoUnlock state and a failure string indicating
   * the proper display state.
   */
  AlreadyOwned: 4096,
  DisplayOnly: 8192
} as const;
