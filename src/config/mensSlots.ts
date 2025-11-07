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
    "Subhrajeet Roychowdh",
    "Sudipta Bhowmik",
    "Surajit Mondal",
    "Jonty",
  ],
  
  // Lot 2 - 8 players
  [
    "Anshuman Dutta",
    "Anirban Bandopadhaya",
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
    "LN BOSE",
    "Abhinav Choudhury",
    "Dibyajyoti Basu",
    "Himanshu",
  ],
  
  // Lot 4 - 8 players
  [
    "Subhajeet Paul",
    "Pranendu Banerjee",
    "AKD",
    "Subhojit das",
    "Ananda",
    "Amit Sandilya",
    "Asmit",
    "Anil Singhal",
  ],
];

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
 * Check if a player is in Group A (has a slot assignment)
 */
export const isGroupAPlayer = (playerName: string): boolean => {
  return getPlayerSlot(playerName) > 0;
};


