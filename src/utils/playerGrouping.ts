import { CategoryType, getCategoryConfig } from "@/config/categories";
import { getPlayerSlot, isGroupAPlayer as mensIsGroupAPlayer } from "@/config/mensSlots";
import { getPlayerLot, isGroupAPlayer as womensIsGroupAPlayer } from "@/config/womensSlots";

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


