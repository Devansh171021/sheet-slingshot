import { useEffect, useState } from "react";
import TeamCard from "@/components/TeamCard";
import PlayerCard from "@/components/PlayerCard";
import BiddingPanel from "@/components/BiddingPanel";
import AuctionHeader from "@/components/AuctionHeader";
import TeamDetailsDialog from "@/components/TeamDetailsDialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, User } from "lucide-react";

/*
  Changes:
  - Added normalizeImageUrl to convert Drive/Dropbox preview/share links to direct image URLs.
  - Use normalizeImageUrl when mapping sheet rows.
  - Improved <img> onError to replace src with a placeholder instead of hiding the element.
  - Added referrerPolicy and crossOrigin attributes to image to reduce referrer issues.
*/

const SHEET_ID = "17WNEvsGoeEN04bzFb92Anc3mygKXH9Wtnwi8STZONak";
const SHEET_GID = "0";

const INITIAL_TEAMS = [
  { name: "Mumbai Mavericks", purse: 100000000, playerCount: 0, color: "#FF6B35" },
  { name: "Delhi Dragons", purse: 100000000, playerCount: 0, color: "#004E89" },
  { name: "Bangalore Blasters", purse: 100000000, playerCount: 0, color: "#F72585" },
  { name: "Chennai Champions", purse: 100000000, playerCount: 0, color: "#FFD60A" },
  { name: "Kolkata Kings", purse: 100000000, playerCount: 0, color: "#7209B7" },
  { name: "Punjab Panthers", purse: 100000000, playerCount: 0, color: "#FF0054" },
  { name: "Hyderabad Hawks", purse: 100000000, playerCount: 0, color: "#06FFA5" },
  { name: "Rajasthan Royals", purse: 100000000, playerCount: 0, color: "#FF006E" },
  { name: "Gujarat Giants", purse: 100000000, playerCount: 0, color: "#8338EC" },
  { name: "Lucknow Legends", purse: 100000000, playerCount: 0, color: "#FB5607" },
];

const roleOrder = ["wicketkeeper", "batsman", "allrounder", "bowler"];  

// Convert common share/preview links to direct image/raw URLs
const normalizeImageUrl = (url?: string) => {
  if (!url) return "";
  const u = url.trim();

  try {
    // Google Drive file preview: /file/d/FILE_ID/view
    let m = u.match(/\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/);
    if (m && m[1]) return `https://drive.google.com/uc?export=download&id=${m[1]}`;

    // Google Drive alternative: open?id=FILE_ID or ?id=FILE_ID
    m = u.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m && m[1]) return `https://drive.google.com/uc?export=download&id=${m[1]}`;

    // Dropbox share links: ?dl=0 or ?dl=1 => raw
    if (u.includes("dropbox.com")) {
      return u.replace("?dl=0", "?raw=1").replace("?dl=1", "?raw=1");
    }

    // Google Photos or other preview pages may include =sxxx (size query). Try returning as-is
    return u;
  } catch (err) {
    return url;
  }
};

const Index = () => {
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [players, setPlayers] = useState<any[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [soldPlayers, setSoldPlayers] = useState<any[]>([]);
  const [unsoldPlayers, setUnsoldPlayers] = useState<any[]>([]);
  const [round, setRound] = useState(1);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);

  const currentPlayer = players[currentPlayerIndex] || null;

  useEffect(() => {
    const fetchPlayersFromSheet = async () => {
      try {
        const endpoint = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&gid=${SHEET_GID}`;
        const res = await fetch(endpoint);
        const text = await res.text();
        const jsonStrMatch = text.match(/\(([
\s\S]*)\);?$/);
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

          const basePrice = Number(basePriceRaw) || 0;

          return {
            id: `sheet-${idx}`,
            name,
            role,
            basePrice,
            imageUrl: normalizeImageUrl(imageUrlRaw?.toString() || ""),
            original: obj,
          };
        });

        const normalized = mapped.map((p: any) => ({
          ...p,
          roleNormalized: (p.role || "").toString().toLowerCase().trim(),
        }));

        normalized.sort((a: any, b: any) => {
          const ia = roleOrder.indexOf(a.roleNormalized);
          const ib = roleOrder.indexOf(b.roleNormalized);
          const va = ia === -1 ? Number.MAX_SAFE_INTEGER : ia;
          const vb = ib === -1 ? Number.MAX_SAFE_INTEGER : ib;
          return va - vb;
        });

        setPlayers(normalized);
        setCurrentPlayerIndex(0);
      } catch (err) {
        console.error("Failed to load players from sheet", err);
      }
    };

    fetchPlayersFromSheet();
  }, []);

  const handleSold = (teamName: string, amount: number) => {
    const updatedTeams = teams.map((team) =>
      team.name === teamName ? { ...team, purse: team.purse - amount, playerCount: team.playerCount + 1 } : team
    );
    setTeams(updatedTeams);

    if (currentPlayer) {
      setSoldPlayers([...soldPlayers, { ...currentPlayer, team: teamName, soldPrice: amount }]);
    }

    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      handleRoundComplete();
    }
  };

  const handleUnsold = () => {
    if (currentPlayer) setUnsoldPlayers([...unsoldPlayers, currentPlayer]);

    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      handleRoundComplete();
    }
  };

  const handleRoundComplete = () => {
    if (round === 1 && unsoldPlayers.length > 0) {
      setPlayers(unsoldPlayers);
      setUnsoldPlayers([]);
      setCurrentPlayerIndex(0);
      setRound(2);
    } else if (round === 2 && unsoldPlayers.length > 0) {
      setRound(3);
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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <AuctionHeader round={round} totalPlayers={players.length} soldPlayers={soldPlayers.length} unsoldPlayers={unsoldPlayers.length} />

        <div className="grid lg:grid-cols-3 gap-8">
          <div>
            <div className="card bg-gradient-card border-border/50 rounded-xl p-6 flex items-center justify-center" style={{ minHeight: 420 }}>
              {currentPlayer?.imageUrl ? (
                <img
                  src={currentPlayer.imageUrl}
                  alt={currentPlayer.name}
                  className="w-full h-[60vh] object-contain rounded-lg"
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    // replace with placeholder on error
                    const el = e.currentTarget as HTMLImageElement;
                    el.onerror = null;
                    el.src = "https://via.placeholder.com/600x800?text=No+Image";
                  }}
                />
              ) : (
                <div className="flex items-center justify-center w-full h-[60vh]">
                  <User className="w-40 h-40 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={handlePrevious} disabled={currentPlayerIndex === 0} className="border-border hover:border-primary">
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <div className="flex-1">
                {currentPlayer && (
                  <PlayerCard name={currentPlayer.name} category={currentPlayer.role} basePrice={currentPlayer.basePrice} imageUrl={currentPlayer.imageUrl} />
                )}
              </div>

              <Button variant="outline" size="icon" onClick={handleNext} disabled={currentPlayerIndex === players.length - 1} className="border-border hover:border-primary">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <BiddingPanel currentPlayer={currentPlayer} teams={teams} onSold={handleSold} onUnsold={handleUnsold} />
          </div>

          <div className="space-y-4">
            {teams.map((team) => (
              <div key={team.name} onClick={() => { setSelectedTeam(team.name); openTeamDialog(); }}>
                <TeamCard name={team.name} purse={team.purse} playerCount={team.playerCount} color={team.color} onClick={() => { setSelectedTeam(team.name); openTeamDialog(); }} />
              </div>
            ))}
          </div>
        </div>

        <TeamDetailsDialog
          isOpen={isTeamDialogOpen}
          onClose={closeTeamDialog}
          teamName={selectedTeam}
          players={selectedTeam ? getTeamPlayers(selectedTeam) : []}
          totalSpent={selectedTeam ? getTeamTotalSpent(selectedTeam) : 0}
        />
      </div>
    </div>
  );
};

export default Index;