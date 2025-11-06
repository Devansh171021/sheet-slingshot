import { CategoryType, getCategoryConfig } from "@/config/categories";
import { getPlayerSlot, isGroupAPlayer as mensIsGroupAPlayer } from "@/config/mensSlots";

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
    // Check against predefined Group A list
    const groupAPlayers = config.groupAPlayers || [];
    const normalizedName = playerName.toLowerCase().trim();
    return groupAPlayers.some(name => name.toLowerCase().trim() === normalizedName);
  }
  
  return false;
};

/**
 * Get the slot number for a player (Men's category only)
 * Returns 0 if not in any slot (Group B)
 */
export const getPlayerSlotNumber = (playerName: string, category: CategoryType): number => {
  if (category === "men") {
    return getPlayerSlot(playerName);
  }
  return 0;
};

