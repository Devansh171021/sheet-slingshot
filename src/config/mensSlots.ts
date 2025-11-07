/**
 * Men's Auction Slot Configuration
 * 
 * This file defines which players belong to which slot in Group A.
 * Each slot contains 8 players, and there are 4 slots total.
 * 
 * TODO: Populate this array with the actual player names for each slot.
 * The structure is: [Slot 1 players, Slot 2 players, Slot 3 players, Slot 4 players]
 */

export const MENS_SLOTS: string[][] = [
  // Lot 1 - 8 players
  [
    "Vedprakash",
    "Adarsh",
    "Vikash Kumar",
    "Siddhant Singh",
    "Subhrajeet Roychowdhuri ",
    "Sudipta Bhowmik",
    "Surajit Mondal",
    "Jonty",
  ],
  
  // Lot 2 - 8 players
  [
    "Anshuman Dutta",
    "Anirban Bandopadhayay ",
    "Jayant Kumar",
    "Subham saroj",
    "Sankha",
    "Abhi Ghosh",
    "Tuhin Ghosal",
    "Prasenjit haldera",
  ],
  
  // Lot 3 - 8 players
  [
    "Debopratim Das",
    "Pradip Naskar",
    "IRFAN AHMED",
    "Krishnendu Chatterjee",
    "L N BOSE",
    "Abhinav Choudhury",
    "Dibyajyoti Basu",
    "Himanshu",
  ],
  
  // Lot 4 - 8 players
  [
    "Subhajeet Paul",
    "Pranendu Banerjee",
    "Avishek Kumar Dutta",
    "Subhojit das",
    "Ashmit Chowdhury",
    "Amit Sandilya",
    "Ashmit Chowdhury",
    "Anil Singhal",
  ],
];

/**
 * Check if a player is in Group A (any slot)
 */
export const isGroupAPlayer = (playerName: string): boolean => {
  return getPlayerSlot(playerName) > 0;
};

/**
 * Helper function to get the slot number (1-4) for a given player name
 * Returns 0 if player is not in any slot (i.e., is in Group B)
 */
export const getPlayerSlot = (playerName: string): number => {
  const normalizedName = playerName.toLowerCase().trim();
  
  for (let slotIndex = 0; slotIndex < MENS_SLOTS.length; slotIndex++) {
    const slot = MENS_SLOTS[slotIndex];
    if (slot.some(name => name.toLowerCase().trim() === normalizedName)) {
      return slotIndex + 1; // Return 1-4 (1-based slot numbers)
    }
  }
  
  return 0; // Not in any slot (Group B player)
};

/**
 * Get the order/index of a player within their lot (0-based)
 * Returns -1 if player is not found in any lot
 */
export const getPlayerLotOrder = (playerName: string): number => {
  const normalizedName = playerName.toLowerCase().trim();
  
  for (let slotIndex = 0; slotIndex < MENS_SLOTS.length; slotIndex++) {
    const slot = MENS_SLOTS[slotIndex];
    const playerIndex = slot.findIndex(name => name.toLowerCase().trim() === normalizedName);
    if (playerIndex !== -1) {
      return playerIndex; // Return the index within the lot
    }
  }
  
  return -1; // Not found
};





