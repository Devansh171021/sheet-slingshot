/**
 * Women's Auction Lot Configuration
 * 
 * This file defines which players belong to which lot in Group A.
 * Each lot contains 4 players, and there are 3 lots total.
 * Each team can select only one player from each lot.
 */

export const WOMENS_LOTS: string[][] = [
  // Lot 1 - Batter Allrounders - 4 players
  [
    "Jayati Banerjee",
    "Kritwika Chatterjee",
    "Debarati Pawashe",
    "MALA PAUL",
  ],
  
  // Lot 2 - Bowler allrounders - 4 players
  [
    "PIYALI DAS",
    "Sourima Bhattacharjee",
    "Sutapa",
    "NAMITA PRIYEA",
  ],
  
  // Lot 3 - Batters - 4 players
  [
    "Rakhi Sandilya",
    "Sutapa Bhowal",
    "SASWATI ROY PODDAR",
    "Jaba Bhattacharjee",
  ],
];

/**
 * Helper function to get the lot number (1-3) for a given player name
 * Returns 0 if player is not in any lot (i.e., is in Group B)
 */
export const getPlayerLot = (playerName: string): number => {
  const normalizedName = playerName.toLowerCase().trim();
  
  for (let lotIndex = 0; lotIndex < WOMENS_LOTS.length; lotIndex++) {
    const lot = WOMENS_LOTS[lotIndex];
    if (lot.some(name => name.toLowerCase().trim() === normalizedName)) {
      return lotIndex + 1; // Return 1-3 (1-based lot numbers)
    }
  }
  
  return 0; // Not in any lot (Group B player)
};

/**
 * Check if a player is in Group A (has a lot assignment)
 */
export const isGroupAPlayer = (playerName: string): boolean => {
  return getPlayerLot(playerName) > 0;
};

