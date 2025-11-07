import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TeamCard from "@/components/TeamCard";
import BiddingPanel from "@/components/BiddingPanel";
import AuctionHeader from "@/components/AuctionHeader";
import TeamDetailsDialog from "@/components/TeamDetailsDialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, User, Download, Trash2, ArrowLeft } from "lucide-react";
import { CategoryType, getCategoryConfig, SHEET_ID } from "@/config/categories";
import { normalizeRole, roleOrder, buildImageCandidates } from "@/utils/playerUtils";
import { normalizeImageUrl } from "@/utils/playerUtils";
import { isGroupAPlayer, getPlayerSlotNumber, getPlayerLotOrder } from "@/utils/playerGrouping";

interface Player {
  id: string;
  name: string;
  role: string;
  basePrice: number;
  imageUrl: string;
  original: any;
  rowIndex: number;
  originalRowIndex: number;
  roleNormalized: string;
  groupA?: boolean;
  slot?: number;
  team?: string;
  soldPrice?: number;
}

interface TeamSlotUsage {
  [teamName: string]: Set<number>; // Track which slots (1-4) each team has filled
}

interface TeamGroupAUsage {
  [teamName: string]: number; // Track how many Group A players each team has
}

const CategoryAuction = () => {
  const { category } = useParams<{ category: CategoryType }>();
  const navigate = useNavigate();
  
  // Redirect if invalid category
  useEffect(() => {
    if (!category || !["men", "women", "veterans"].includes(category)) {
      navigate("/", { replace: true });
    }
  }, [category, navigate]);

  if (!category || !["men", "women", "veterans"].includes(category)) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <p>Redirecting...</p>
    </div>;
  }

  const config = getCategoryConfig(category);
  const STORAGE_KEY = `auction_data_${category}`;

  const [teams, setTeams] = useState(() => config.teams);
  const [isLoading, setIsLoading] = useState(true);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]); // All players from sheet
  const [players, setPlayers] = useState<Player[]>([]); // Current phase players
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [soldPlayers, setSoldPlayers] = useState<Player[]>([]);
  const [unsoldPlayers, setUnsoldPlayers] = useState<Player[]>([]);
  const [round, setRound] = useState(1);
  
  // Phase tracking for auction flow
  const [currentPhase, setCurrentPhase] = useState<string>(""); // "groupA", "groupB", "lot1", "lot2", "lot3", "lot4"
  const [phaseRound, setPhaseRound] = useState(1); // Round within current phase
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [currentImageSrc, setCurrentImageSrc] = useState<string>("");
  const [imageError, setImageError] = useState(false);
  
  // Track slot usage for Men's category
  const [teamSlotUsage, setTeamSlotUsage] = useState<TeamSlotUsage>({});
  
  // Track Group A usage for Women's category
  const [teamGroupAUsage, setTeamGroupAUsage] = useState<TeamGroupAUsage>({});

  const currentPlayer = players[currentPlayerIndex] || null;

  // Initialize slot/Group A tracking
  useEffect(() => {
    if (!category) return;
    const config = getCategoryConfig(category);
    const initialSlotUsage: TeamSlotUsage = {};
    const initialGroupAUsage: TeamGroupAUsage = {};
    
    config.teams.forEach(team => {
      initialSlotUsage[team.name] = new Set<number>();
      initialGroupAUsage[team.name] = 0;
    });
    
    setTeamSlotUsage(initialSlotUsage);
    setTeamGroupAUsage(initialGroupAUsage);
  }, [category]);

  // Update image source when player changes
  useEffect(() => {
    if (currentPlayer) {
      const candidates = buildImageCandidates(currentPlayer.name, currentPlayer.imageUrl);
      setCurrentImageSrc(candidates[0] || "");
      setImageError(false);
    }
  }, [currentPlayer?.name, currentPlayer?.imageUrl]);

  // Fetch players from Google Sheets
  useEffect(() => {
    if (!category) return;
    
    const config = getCategoryConfig(category);
    
    const fetchPlayersFromSheet = async () => {
      try {
        const endpoint = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${config.sheetGid}`;
        const res = await fetch(endpoint);
        const text = await res.text();
        const jsonStrMatch = text.match(/\(([\s\S]*)\);?$/);
        const json = jsonStrMatch ? JSON.parse(jsonStrMatch[1]) : null;
        if (!json?.table) {
          console.warn("Sheet JSON did not include table. Check that the sheet is public/readable.");
          return;
        }

        const cols = json.table.cols.map((c: any) => (c.label || c.id || "").toString().trim());
        const rows = json.table.rows || [];

        const mapped = rows.map((r: any, idx: number) => {
          const obj: any = {};
          (r.c || []).forEach((cell: any, i: number) => {
            const header = cols[i] || `col${i}`;
            obj[header] = cell ? cell.v : "";
          });

          const name =
            obj["Name"] || obj["Player"] || obj["player_name"] || obj["Full Name"] || obj[cols[0]] || `Player ${idx + 1}`;
          const role =
            obj["Role"] || obj["Position"] || obj["role"] || obj[cols.find((h: string) => /role|position/i.test(h))] || "";
          const basePriceRaw =
            obj["BasePrice"] || obj["Base Price"] || obj["Price"] || obj["base_price"] || obj["basePrice"] || 0;
          const imageUrlRaw =
            obj["Image"] || obj["ImageUrl"] || obj["Photo"] || obj["image"] || obj["image_url"] || "";

          // Override base price to 5000 for all players across all categories
          const basePrice = 5000;

          const player: Player = {
            id: `sheet-${idx}`,
            name,
            role,
            basePrice,
            imageUrl: normalizeImageUrl(imageUrlRaw?.toString() || ""),
            original: obj,
            rowIndex: idx + 2,
            originalRowIndex: idx,
            roleNormalized: normalizeRole(role),
          };

          // Determine Group A status and slot/lot
          if (config.hasGrouping) {
            player.groupA = isGroupAPlayer(name, category);
            if ((category === "men" || category === "women") && player.groupA) {
              player.slot = getPlayerSlotNumber(name, category);
            }
          }

          return player;
        });

        // Filter out captains and mentors if needed
        let filtered = mapped;
        if (config.excludeCaptains) {
          const captainAndMentorNames = config.teams
            .flatMap(team => [
              team.captain?.toLowerCase().trim(),
              team.mentor?.toLowerCase().trim()
            ])
            .filter(Boolean);
          
          filtered = mapped.filter((p: Player) => {
            const playerNameLower = (p.name || "").toLowerCase().trim();
            return !captainAndMentorNames.some(name => name === playerNameLower);
          });
          
          console.log(`Filtered out ${mapped.length - filtered.length} captain/mentor players from auction`);
        }

        // Sort by role
        const normalized = filtered.map((p: Player) => ({
          ...p,
          roleNormalized: normalizeRole(p.role),
        }));

        normalized.sort((a: Player, b: Player) => {
          const ia = roleOrder.indexOf(a.roleNormalized);
          const ib = roleOrder.indexOf(b.roleNormalized);
          const va = ia === -1 ? Number.MAX_SAFE_INTEGER : ia;
          const vb = ib === -1 ? Number.MAX_SAFE_INTEGER : ib;
          if (va === vb) return 0;
          return va - vb;
        });

        setAllPlayers(normalized);
        setIsLoading(false);
        
        // Initialize phase based on category
        if (category === "women") {
          // Start with Lot 1 - sort by lot order
          const lot1Players = normalized
            .filter(p => p.groupA && p.slot === 1)
            .sort((a, b) => {
              const orderA = getPlayerLotOrder(a.name, category);
              const orderB = getPlayerLotOrder(b.name, category);
              return orderA - orderB;
            });
          setPlayers(lot1Players);
          setCurrentPhase("lot1");
          setPhaseRound(1);
          setRound(1);
        } else if (category === "men") {
          // Start with Lot 1 - sort by lot order
          const lot1Players = normalized
            .filter(p => p.groupA && p.slot === 1)
            .sort((a, b) => {
              const orderA = getPlayerLotOrder(a.name, category);
              const orderB = getPlayerLotOrder(b.name, category);
              return orderA - orderB;
            });
          setPlayers(lot1Players);
          setCurrentPhase("lot1");
          setPhaseRound(1);
          setRound(1);
        } else {
          // Veterans - no phases
          setPlayers(normalized);
          setCurrentPhase("all");
          setPhaseRound(1);
          setRound(1);
        }
        setCurrentPlayerIndex(0);
      } catch (err) {
        console.error("Failed to load players from sheet", err);
        setIsLoading(false);
      }
    };

    fetchPlayersFromSheet();
  }, [category]);

  // Save to local storage
  const saveToLocalStorage = (player: Player, status: "sold" | "unsold", teamName?: string, amount?: number) => {
    try {
      const transaction = {
        id: `${Date.now()}-${Math.random()}`,
        playerName: player.name,
        playerRole: player.role,
        basePrice: player.basePrice,
        status: status,
        team: teamName || "",
        amount: amount || 0,
        round: round,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleString(),
        category: category,
      };

      const existingData = localStorage.getItem(STORAGE_KEY);
      const transactions = existingData ? JSON.parse(existingData) : [];
      transactions.push(transaction);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      
      console.log("✅ Saved to local storage:", transaction);
    } catch (error) {
      console.error("Failed to save to local storage:", error);
    }
  };

  // Export CSV
  const exportToCSV = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        alert("No data to export!");
        return;
      }

      const transactions = JSON.parse(data);
      const headers = ["Date", "Player Name", "Role", "Base Price (Points)", "Status", "Team", "Amount (Points)", "Round"];
      const csvRows = [headers.join(",")];
      
      transactions.forEach((t: any) => {
        const row = [
          `"${t.date}"`,
          `"${t.playerName}"`,
          `"${t.playerRole}"`,
          t.basePrice,
          `"${t.status}"`,
          `"${t.team}"`,
          t.amount,
          t.round,
        ];
        csvRows.push(row.join(","));
      });
      
      const csv = csvRows.join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `auction-data-${category}-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      alert("Data exported successfully!");
    } catch (error) {
      console.error("Failed to export:", error);
      alert("Failed to export data!");
    }
  };

  // Clear local storage
  const clearLocalStorage = () => {
    if (confirm("Are you sure you want to clear all saved auction data? This cannot be undone!")) {
      localStorage.removeItem(STORAGE_KEY);
      alert("All saved data has been cleared!");
    }
  };

  // Check if team can buy this player (constraint checking)
  const canTeamBuyPlayer = (teamName: string, player: Player, bidAmount?: number): { canBuy: boolean; reason?: string } => {
    if (!player || !config.hasGrouping) {
      return { canBuy: true }; // Veterans or no grouping - no constraints
    }

    // Men's and Women's category: Check slot/lot constraints
    if ((category === "men" || category === "women") && player.groupA && player.slot) {
      const teamSlots = teamSlotUsage[teamName] || new Set();
      
      // Check if team already has a player from this slot/lot
      if (teamSlots.has(player.slot)) {
        return { 
          canBuy: false, 
          reason: `Team already has a player from Lot ${player.slot}` 
        };
      }
      
      // Check if team already has max Group A players (max slots/lots)
      const maxSlots = category === "men" ? 4 : 3;
      if (teamSlots.size >= maxSlots) {
        return { 
          canBuy: false, 
          reason: `Team already has ${maxSlots} Group A players (max allowed)` 
        };
      }

      // Check budget constraint: Teams must have at least 25,000 points remaining after Group A lots
      if (bidAmount !== undefined && currentPhase.startsWith("lot")) {
        const team = teams.find(t => t.name === teamName);
        if (team) {
          const remainingAfterPurchase = team.purse - bidAmount;
          if (remainingAfterPurchase < 25000) {
            return {
              canBuy: false,
              reason: `Purchase would leave ${remainingAfterPurchase.toLocaleString()} points. Teams must have at least 25,000 points remaining after Group A auction.`
            };
          }
        }
      }
    }

    // Men's category Group B: Check budget constraint for completing roster
    // Each team must have exactly 11 players total, and each Group B player costs minimum 5,000 points
    if (category === "men" && !player.groupA && currentPhase === "groupB" && bidAmount !== undefined) {
      const team = teams.find(t => t.name === teamName);
      if (team) {
        // Check if team already has 11 players
        if (team.playerCount >= 11) {
          return {
            canBuy: false,
            reason: `Team already has 11 players (full roster). Cannot buy more players.`
          };
        }
        
        const currentPlayerCount = team.playerCount;
        const playersAfterPurchase = currentPlayerCount + 1; // Count after this purchase
        const playersRemaining = 11 - playersAfterPurchase; // Players still needed after this purchase
        
        // Only check budget constraint if there are remaining players needed
        if (playersRemaining > 0) {
          const minRequiredForRemaining = playersRemaining * 5000; // Minimum points needed for remaining players
          const remainingAfterPurchase = team.purse - bidAmount;
          
          if (remainingAfterPurchase < minRequiredForRemaining) {
            const maxAllowedSpend = team.purse - minRequiredForRemaining;
            return {
              canBuy: false,
              reason: `Team has ${currentPlayerCount} players. After this purchase, ${playersRemaining} more players needed. Must keep at least ${minRequiredForRemaining.toLocaleString()} points (${minRequiredForRemaining / 1000}K) for remaining players. Maximum bid: ${maxAllowedSpend.toLocaleString()} points.`
            };
          }
        }
      }
    }

    return { canBuy: true };
  };

  // Handle sold
  const handleSold = async (teamName: string, amount: number) => {
    if (!currentPlayer) return;

    // Update teams
    const updatedTeams = teams.map((team) =>
      team.name === teamName ? { ...team, purse: team.purse - amount, playerCount: team.playerCount + 1 } : team
    );
    setTeams(updatedTeams);

    // Update slot/lot usage for Men's and Women's
    if ((category === "men" || category === "women") && currentPlayer.groupA && currentPlayer.slot) {
      setTeamSlotUsage(prev => {
        const newUsage = { ...prev };
        if (!newUsage[teamName]) {
          newUsage[teamName] = new Set();
        }
        newUsage[teamName] = new Set(newUsage[teamName]).add(currentPlayer.slot!);
        return newUsage;
      });
    }

    const soldPlayer = { ...currentPlayer, team: teamName, soldPrice: amount };
    setSoldPlayers([...soldPlayers, soldPlayer]);
    saveToLocalStorage(currentPlayer, "sold", teamName, amount);

    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      handleRoundComplete();
    }
  };

  // Handle unsold
  const handleUnsold = async () => {
    if (!currentPlayer) return;
    
    setUnsoldPlayers([...unsoldPlayers, currentPlayer]);
    saveToLocalStorage(currentPlayer, "unsold");

    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      handleRoundComplete();
    }
  };

  // Round completion - handles phase transitions
  const handleRoundComplete = () => {
    if (category === "women") {
      handleWomenRoundComplete();
    } else if (category === "men") {
      handleMenRoundComplete();
    } else {
      // Veterans - standard rounds
      if (phaseRound === 1) {
        if (unsoldPlayers.length > 0) {
          // Round 2 - only if there are unsold players
          setPlayers(unsoldPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setPhaseRound(2);
          setRound(2);
        } else {
          // All players sold, auction complete
          setPhaseRound(3);
          setRound(3);
        }
      } else if (phaseRound === 2 && unsoldPlayers.length > 0) {
        // Final round
        setPhaseRound(3);
        setRound(3);
      }
    }
  };

  // Women's auction: Lot 1 Round 1 → Lot 1 Round 2 → Lot 2 Round 1 → Lot 2 Round 2 → Lot 3 Round 1 → Lot 3 Round 2 → Group B (2 rounds)
  const handleWomenRoundComplete = () => {
    if (currentPhase.startsWith("lot")) {
      const currentLot = parseInt(currentPhase.replace("lot", ""));
      
      if (phaseRound === 1) {
        // Round 1 completed - check if there are unsold players for this lot
        // Filter unsold players from current round that belong to this lot
        const currentLotUnsold = unsoldPlayers.filter(p => p.groupA && p.slot === currentLot);
        if (currentLotUnsold.length > 0) {
          // Round 2 of current lot - show only unsold players from this lot
          setPlayers(currentLotUnsold);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setPhaseRound(2);
          // Round number: Lot 1 R1=1, Lot 1 R2=2, Lot 2 R1=3, Lot 2 R2=4, Lot 3 R1=5, Lot 3 R2=6
          setRound((currentLot - 1) * 2 + 2);
        } else {
          // No unsold players, move to next lot or Group B
          if (currentLot < 3) {
            // Move to next lot Round 1
            const nextLot = currentLot + 1;
            const nextLotPlayers = allPlayers
              .filter(p => p.groupA && p.slot === nextLot)
              .sort((a, b) => {
                const orderA = getPlayerLotOrder(a.name, category);
                const orderB = getPlayerLotOrder(b.name, category);
                return orderA - orderB;
              });
            setPlayers(nextLotPlayers);
            setUnsoldPlayers([]);
            setCurrentPlayerIndex(0);
            setCurrentPhase(`lot${nextLot}`);
            setPhaseRound(1);
            setRound((nextLot - 1) * 2 + 1);
          } else {
            // Move to Group B Round 1
            const groupBPlayers = allPlayers.filter(p => !p.groupA);
            setPlayers(groupBPlayers);
            setUnsoldPlayers([]);
            setCurrentPlayerIndex(0);
            setCurrentPhase("groupB");
            setPhaseRound(1);
            setRound(7); // After Lot 3 Round 2 (round 6), Group B Round 1 is round 7
          }
        }
      } else if (phaseRound === 2) {
        // Round 2 completed - move to next lot or Group B
        if (currentLot < 3) {
          // Move to next lot Round 1
          const nextLot = currentLot + 1;
          const nextLotPlayers = allPlayers
            .filter(p => p.groupA && p.slot === nextLot)
            .sort((a, b) => {
              const orderA = getPlayerLotOrder(a.name, category);
              const orderB = getPlayerLotOrder(b.name, category);
              return orderA - orderB;
            });
          setPlayers(nextLotPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setCurrentPhase(`lot${nextLot}`);
          setPhaseRound(1);
          setRound((nextLot - 1) * 2 + 1);
        } else {
          // Move to Group B Round 1
          const groupBPlayers = allPlayers.filter(p => !p.groupA);
          setPlayers(groupBPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setCurrentPhase("groupB");
          setPhaseRound(1);
          setRound(7);
        }
      }
    } else if (currentPhase === "groupB") {
      if (phaseRound === 1) {
        if (unsoldPlayers.length > 0) {
          // Round 2 of Group B - only if there are unsold players
          setPlayers(unsoldPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setPhaseRound(2);
          setRound(8);
        } else {
          // All players sold, auction complete
          setPhaseRound(3);
          setRound(9);
        }
      } else if (phaseRound === 2 && unsoldPlayers.length > 0) {
        // Final round
        setPhaseRound(3);
        setRound(9);
      }
    }
  };

  // Men's auction: Lot 1 Round 1 → Lot 1 Round 2 → Lot 2 Round 1 → Lot 2 Round 2 → ... → Group B (2 rounds)
  const handleMenRoundComplete = () => {
    if (currentPhase.startsWith("lot")) {
      const currentLot = parseInt(currentPhase.replace("lot", ""));
      
      if (phaseRound === 1) {
        // Round 1 completed - check if there are unsold players for this lot
        // Filter unsold players from current round that belong to this lot
        const currentLotUnsold = unsoldPlayers.filter(p => p.groupA && p.slot === currentLot);
        if (currentLotUnsold.length > 0) {
          // Round 2 of current lot - show only unsold players from this lot
          setPlayers(currentLotUnsold);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setPhaseRound(2);
          // Round number: Lot 1 R1=1, Lot 1 R2=2, Lot 2 R1=3, Lot 2 R2=4, etc.
          setRound((currentLot - 1) * 2 + 2);
        } else {
          // No unsold players, move to next lot or Group B
          if (currentLot < 4) {
            // Move to next lot Round 1
            const nextLot = currentLot + 1;
            const nextLotPlayers = allPlayers.filter(p => p.groupA && p.slot === nextLot);
            setPlayers(nextLotPlayers);
            setUnsoldPlayers([]);
            setCurrentPlayerIndex(0);
            setCurrentPhase(`lot${nextLot}`);
            setPhaseRound(1);
            setRound((nextLot - 1) * 2 + 1);
          } else {
            // Move to Group B Round 1
            const groupBPlayers = allPlayers.filter(p => !p.groupA);
            setPlayers(groupBPlayers);
            setUnsoldPlayers([]);
            setCurrentPlayerIndex(0);
            setCurrentPhase("groupB");
            setPhaseRound(1);
            setRound(9); // After Lot 4 Round 2 (round 8), Group B Round 1 is round 9
          }
        }
      } else if (phaseRound === 2) {
        // Round 2 completed - move to next lot or Group B
        if (currentLot < 4) {
          // Move to next lot Round 1
          const nextLot = currentLot + 1;
          const nextLotPlayers = allPlayers.filter(p => p.groupA && p.slot === nextLot);
          setPlayers(nextLotPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setCurrentPhase(`lot${nextLot}`);
          setPhaseRound(1);
          setRound((nextLot - 1) * 2 + 1);
        } else {
          // Move to Group B Round 1
          const groupBPlayers = allPlayers.filter(p => !p.groupA);
          setPlayers(groupBPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setCurrentPhase("groupB");
          setPhaseRound(1);
          setRound(9);
        }
      }
    } else if (currentPhase === "groupB") {
      if (phaseRound === 1) {
        if (unsoldPlayers.length > 0) {
          // Round 2 of Group B - only if there are unsold players
          setPlayers(unsoldPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setPhaseRound(2);
          setRound(10);
        } else {
          // All players sold, auction complete
          setPhaseRound(4);
          setRound(12);
        }
      } else if (phaseRound === 2) {
        if (unsoldPlayers.length > 0) {
          // Round 3 of Group B - only if there are unsold players from round 2
          setPlayers(unsoldPlayers);
          setUnsoldPlayers([]);
          setCurrentPlayerIndex(0);
          setPhaseRound(3);
          setRound(11);
        } else {
          // All players sold, auction complete
          setPhaseRound(4);
          setRound(12);
        }
      } else if (phaseRound === 3 && unsoldPlayers.length > 0) {
        // Final round - auction complete
        setPhaseRound(4);
        setRound(12);
      }
    }
  };

  const handleNext = () => {
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentPlayerIndex > 0) {
      setCurrentPlayerIndex(currentPlayerIndex - 1);
    }
  };

  const openTeamDialog = () => setIsTeamDialogOpen(true);
  const closeTeamDialog = () => setIsTeamDialogOpen(false);

  const getTeamPlayers = (teamName: string) => {
    return soldPlayers.filter((p) => p.team === teamName);
  };

  const getTeamTotalSpent = (teamName: string) => {
    const t = getTeamPlayers(teamName);
    return t.reduce((s, p) => s + (p.soldPrice || 0), 0);
  };

  // Get constraint info for current player and team
  const getConstraintInfo = (teamName: string, bidAmount?: number) => {
    if (!currentPlayer) return null;
    return canTeamBuyPlayer(teamName, currentPlayer, bidAmount);
  };

  // Get phase information for display
  const getPhaseInfo = () => {
    if (category === "women") {
      if (currentPhase.startsWith("lot")) {
        const lotNum = currentPhase.replace("lot", "");
        return `Lot ${lotNum} - Round ${phaseRound}`;
      } else if (currentPhase === "groupB") {
        return `Group B - Round ${phaseRound}`;
      }
    } else if (category === "men") {
      if (currentPhase.startsWith("lot")) {
        const lotNum = currentPhase.replace("lot", "");
        return `Lot ${lotNum} - Round ${phaseRound}`;
      } else if (currentPhase === "groupB") {
        return `Group B - Round ${phaseRound}`;
      }
    }
    return "";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">Loading auction data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-3 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => navigate("/")}
            className="border-border hover:border-primary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Categories
          </Button>
        </div>

        <AuctionHeader 
          round={round} 
          totalPlayers={players.length} 
          soldPlayers={soldPlayers.length} 
          unsoldPlayers={unsoldPlayers.length}
          categoryName={config.name}
          phaseInfo={getPhaseInfo()}
        />
        
        {/* Data Management Buttons */}
        <div className="flex items-center justify-end gap-3">
          <Button 
            variant="outline" 
            onClick={exportToCSV}
            className="border-border hover:border-primary"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button 
            variant="outline" 
            onClick={clearLocalStorage}
            className="border-destructive/50 hover:border-destructive text-destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Data
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Side - Player Card */}
          <div className="flex flex-col gap-6">
            {currentPlayer && (
              <div className="bg-gradient-card border border-border/50 rounded-xl p-8 shadow-card">
                {/* Photo */}
                <div className="w-full aspect-[3/4] rounded-lg bg-muted/30 flex items-center justify-center overflow-hidden mb-6 border-2 border-border/50">
                  {!imageError && currentImageSrc ? (
                    <img
                      key={currentPlayer.name}
                      src={currentImageSrc}
                      alt={currentPlayer.name}
                      className="w-full h-full object-cover"
                      loading="eager"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      onError={() => {
                        const candidates = buildImageCandidates(currentPlayer.name, currentPlayer.imageUrl);
                        const currentIndex = candidates.indexOf(currentImageSrc);
                        const nextIndex = currentIndex + 1;
                        
                        if (nextIndex < candidates.length) {
                          setCurrentImageSrc(candidates[nextIndex]);
                        } else {
                          setImageError(true);
                        }
                      }}
                      onLoad={() => {
                        setImageError(false);
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <User className="w-24 h-24 text-muted-foreground mb-2" />
                      <p className="text-xs text-muted-foreground text-center px-4">
                        No image found
                      </p>
                    </div>
                  )}
                </div>
                
                {/* Name + Role */}
                <div className="text-center mb-4">
                  <h2 className="text-3xl font-bold text-foreground mb-2">
                    {currentPlayer.name}
                  </h2>
                  {currentPlayer.role ? (
                    <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full border border-primary/20 mb-2">
                      <span className="text-sm font-semibold capitalize">{normalizeRole(currentPlayer.role)}</span>
                    </div>
                  ) : null}
                  {currentPlayer.groupA && (
                    <div className="mt-2">
                      <span className="inline-block px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-semibold">
                        Group A
                        {currentPlayer.slot && ` - Slot ${currentPlayer.slot}`}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Base Price */}
                <div className="text-center pt-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground mb-2">Base Price</p>
                  <p className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                    {(currentPlayer.basePrice || 500).toLocaleString()} Points
                  </p>
                </div>
              </div>
            )}
            
            {/* Navigation Buttons */}
            <div className="flex items-center justify-center gap-4">
              <Button 
                variant="outline" 
                size="icon" 
                onClick={handlePrevious} 
                disabled={currentPlayerIndex === 0} 
                className="border-border hover:border-primary h-12 w-12"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <span className="text-sm text-muted-foreground">
                {currentPlayerIndex + 1} / {players.length}
              </span>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={handleNext} 
                disabled={currentPlayerIndex === players.length - 1} 
                className="border-border hover:border-primary h-12 w-12"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Middle - Bidding Panel */}
          <div className="space-y-6">
            <BiddingPanel 
              currentPlayer={currentPlayer ? {
                name: currentPlayer.name,
                category: currentPlayer.role || "",
                basePrice: currentPlayer.basePrice,
                imageUrl: currentPlayer.imageUrl,
              } : null}
              teams={teams} 
              onSold={handleSold} 
              onUnsold={handleUnsold} 
              allowZeroPurchase={
                (category === "women" && currentPhase === "groupB" && phaseRound >= 2) ||
                (category === "men" && currentPhase === "groupB" && phaseRound >= 2) ||
                (category === "veterans" && phaseRound >= 3)
              }
              category={category}
              constraintInfo={getConstraintInfo}
            />
          </div>

          {/* Right Side - Teams */}
          <div className="grid grid-cols-2 gap-3">
            {teams.map((team) => (
              <div key={team.name} onClick={() => { setSelectedTeam(team.name); openTeamDialog(); }}>
                <TeamCard 
                  name={team.name} 
                  purse={team.purse} 
                  playerCount={team.playerCount} 
                  color={team.color}
                  captain={team.captain}
                  mentor={team.mentor}
                  onClick={() => { setSelectedTeam(team.name); openTeamDialog(); }} 
                />
              </div>
            ))}
          </div>
        </div>

        <TeamDetailsDialog
          open={isTeamDialogOpen}
          onOpenChange={setIsTeamDialogOpen}
          teamName={selectedTeam || ""}
          teamColor={teams.find((t) => t.name === selectedTeam)?.color || "#999999"}
          players={selectedTeam ? getTeamPlayers(selectedTeam).map((p: any) => ({ ...p, category: p.role })) : []}
          totalSpent={selectedTeam ? getTeamTotalSpent(selectedTeam) : 0}
          remainingPurse={teams.find((t) => t.name === selectedTeam)?.purse || 0}
        />
      </div>
    </div>
  );
};

export default CategoryAuction;

