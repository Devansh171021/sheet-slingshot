export type CategoryType = "men" | "women" | "veterans";

export interface Team {
  name: string;
  purse: number;
  playerCount: number;
  color: string;
  captain: string;
  mentor?: string;
}

export interface CategoryConfig {
  id: CategoryType;
  name: string;
  sheetGid: string;
  teams: Team[];
  excludeCaptains: boolean;
  hasGrouping: boolean;
  groupARules?: {
    maxPerTeam?: number; // For Women's: max 3 Group A players
    slots?: number; // For Men's: 4 slots
    playersPerSlot?: number; // For Men's: 8 players per slot
  };
  groupAPlayers?: string[]; // For Women's: predefined Group A list
}

export const SHEET_ID = "17WNEvsGoeEN04bzFb92Anc3mygKXH9Wtnwi8STZONak";

export const CATEGORIES: Record<CategoryType, CategoryConfig> = {
  men: {
    id: "men",
    name: "Men's Auction",
    sheetGid: "0",
    teams: [
      { name: "Dark Knights", purse: 50000, playerCount: 0, color: "#1a1a1a", captain: "Shourya Shikhar Singh", mentor: "Shib Pattnayak" },
      { name: "Giant Slayers", purse: 50000, playerCount: 0, color: "#FF6B35", captain: "SIDDHARTHA GHOSH", mentor: "SAMARESH GAYAN" },
      { name: "Desi Boyz", purse: 50000, playerCount: 0, color: "#FFD60A", captain: "AMIT SAHA", mentor: "Biswajit Swain" },
      { name: "Warriors", purse: 50000, playerCount: 0, color: "#004E89", captain: "Argha Chatterjee", mentor: "Santanu Ghosh" },
      { name: "Mighty Bulls", purse: 50000, playerCount: 0, color: "#FF0054", captain: "Hrishikesh Mukherjee", mentor: "Pankaj kumar" },
      { name: "Ninja X", purse: 50000, playerCount: 0, color: "#7209B7", captain: "Surya", mentor: "Gaurav Singh" },
      { name: "Red Dragons", purse: 50000, playerCount: 0, color: "#DC2626", captain: "Krishnendu Hazra", mentor: "souvik roy" },
      { name: "Thunderwolves", purse: 50000, playerCount: 0, color: "#3B82F6", captain: "Abir Roy", mentor: "Amit Mishra" },
    ],
    excludeCaptains: true, // Men's excludes captains and mentors from auction
    hasGrouping: true,
    groupARules: {
      slots: 4,
      playersPerSlot: 8,
    },
  },
  women: {
    id: "women",
    name: "Women's Auction",
    sheetGid: "1152505110",
    teams: [
      { name: "Jemimah Warriors", purse: 50000, playerCount: 0, color: "#8B5CF6", captain: "Manisha Singhal" },
      { name: "Richa Blasters", purse: 50000, playerCount: 0, color: "#EC4899", captain: "Sujata prsad" },
      { name: "Harman Fighters", purse: 50000, playerCount: 0, color: "#F59E0B", captain: "Medha Kundu" },
      { name: "Smriti Challengers", purse: 50000, playerCount: 0, color: "#10B981", captain: "Dipti Chaubey" },
    ],
    excludeCaptains: true,
    hasGrouping: true,
    groupARules: {
      maxPerTeam: 3, // Max 3 Group A players per team
    },
    groupAPlayers: [
      "Debarati Pawashe",
      "Jayati Banerjee",
      "Kritwika Chatterjee",
      "SASWATI ROY PODDAR",
      "Sutapa Bhowal",
      "Sourima Bhattacharjee",
      "PIYALI DAS",
      "NAMITA PRIYEA",
      "Rakhi Sandilya",
      "Rohini",
      "Jaba Bhattacharjee",
      "Sutapa", // Duplicate name, retain both
    ],
  },
  veterans: {
    id: "veterans",
    name: "Veterans Auction",
    sheetGid: "333670857",
    teams: [
      { name: "Gavaskar Warriors", purse: 50000, playerCount: 0, color: "#1E40AF", captain: "Dipak Bhattacharya" },
      { name: "Kapil Blasters", purse: 50000, playerCount: 0, color: "#DC2626", captain: "Tanmay" },
      { name: "Amarnath Fighters", purse: 50000, playerCount: 0, color: "#059669", captain: "Chiradip Sinha" },
      { name: "Roger Challengers", purse: 50000, playerCount: 0, color: "#7C3AED", captain: "Sumit Chanda" },
    ],
    excludeCaptains: true,
    hasGrouping: false, // Open auction, no Group A/B restrictions
  },
};

export const getCategoryConfig = (category: CategoryType): CategoryConfig => {
  return CATEGORIES[category];
};

