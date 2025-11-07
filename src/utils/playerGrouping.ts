import { CategoryType, getCategoryConfig } from "@/config/categories";
import { getPlayerSlot, isGroupAPlayer as mensIsGroupAPlayer, getPlayerLotOrder as getMensLotOrder } from "@/config/mensSlots";
import { getPlayerLot, isGroupAPlayer as womensIsGroupAPlayer, getPlayerLotOrder as getWomensLotOrder } from "@/config/womensSlots";

/**
 * Check if a player is in Group A based on category rules
 */
export const isGroupAPlayer = (playerName: string, category: CategoryType): boolean => {
  const config = getCategoryConfig(category);
  
  if (!config.hasGrouping) {
    return false; // Veterans has no grouping
  }
  
  if (category === "men") {
    return mensIsGroupAPlayer(playerName);
  }
  
  if (category === "women") {
    return womensIsGroupAPlayer(playerName);
  }
  
  return false;
};

/**
 * Get the slot/lot number for a player
 * Returns 0 if not in any slot/lot (Group B)
 */
export const getPlayerSlotNumber = (playerName: string, category: CategoryType): number => {
  if (category === "men") {
    return getPlayerSlot(playerName);
  }
  if (category === "women") {
    return getPlayerLot(playerName);
  }
  return 0;
};

/**
 * Get the order/index of a player within their lot/slot
 * Returns -1 if player is not found in any lot/slot
 */
export const getPlayerLotOrder = (playerName: string, category: CategoryType): number => {
  if (category === "men") {
    return getMensLotOrder(playerName);
  }
  if (category === "women") {
    return getWomensLotOrder(playerName);
  }
  return -1;
};


