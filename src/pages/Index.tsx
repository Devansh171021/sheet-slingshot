// src/pages/Index.tsx
import { useEffect, useState } from "react";
import TeamCard from "@/components/TeamCard";
import PlayerCard from "@/components/PlayerCard";
import BiddingPanel from "@/components/BiddingPanel";
import AuctionHeader from "@/components/AuctionHeader";
import TeamDetailsDialog from "@/components/TeamDetailsDialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";

// Order of role-based auction rounds (must match your sheet values)
const ROLE_ORDER = ["Batsman", "Bowler", "Allrounder", "Wicketkeeper"];

// Mock teams (unchanged)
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

// Mock players — NOTE: add 'role' for each player; map this from Google Sheets in your real loader
const ALL_PLAYERS = [
  { id: 1, name: "Virat Kohli", role: "Batsman", category: "Men (Above 14...)", basePrice: 20000000, imageUrl: "" },
  { id: 2, name: "Jasprit Bumrah", role: "Bowler", category: "Men (Above 14...)", basePrice: 18000000, imageUrl: "" },
  { id: 3, name: "Rohit Sharma", role: "Batsman", category: "Men (Above 14...)", basePrice: 19000000, imageUrl: "" },
  { id: 4, name: "KL Rahul", role: "Batsman", category: "Men (Above 14...)", basePrice: 17000000, imageUrl: "" },
  { id: 5, name: "Ravindra Jadeja", role: "Allrounder", category: "Men (Above 14...)", basePrice: 16000000, imageUrl: "" },
  { id: 6, name: "Mohammed Shami", role: "Bowler", category: "Men (Above 14...)", basePrice: 15000000, imageUrl: "" },
  { id: 7, name: "Rishabh Pant", role: "Wicketkeeper", category: "Men (Above 14...)", basePrice: 14000000, imageUrl: "" },
  { id: 8, name: "Hardik Pandya", role: "Allrounder", category: "Men (Above 14...)", basePrice: 15000000, imageUrl: "" },
  { id: 9, name: "Shubman Gill", role: "Batsman", category: "Men (Above 14...)", basePrice: 13000000, imageUrl: "" },
  { id: 10, name: "Yuzvendra Chahal", role: "Bowler", category: "Men (Above 14...)", basePrice: 12000000, imageUrl: "" },
];

const Index = () => {
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [allPlayers, setAllPlayers] = useState(ALL_PLAYERS); // replace with sheet-loaded data
  const [soldPlayers, setSoldPlayers] = useState<any[]>([]);
  const [unsoldPlayers, setUnsoldPlayers] = useState<any[]>([]); // accumulates unsold across role rounds

  // roundIndex: 0..ROLE_ORDER.length-1 => role rounds; ROLE_ORDER.length => final zero-price round
  const [roundIndex, setRoundIndex] = useState<number>(0);
  const isFinalZeroRound = roundIndex === ROLE_ORDER.length;

  // players for the active round and current index
  const [players, setPlayers] = useState<any[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  // initialize players when roundIndex or allPlayers changes
  useEffect(() => {
    if (isFinalZeroRound) {
      // final zero-price round uses all accumulated unsold players
      setPlayers(unsoldPlayers);
      setCurrentPlayerIndex(0);
    } else {
      const role = ROLE_ORDER[roundIndex];
      const rolePlayers = allPlayers.filter((p) => String(p.role).trim().toLowerCase() === role.trim().toLowerCase());
      setPlayers(rolePlayers);
      setCurrentPlayerIndex(0);
      // do NOT clear unsoldPlayers here — we accumulate across role rounds for the final
    }
  }, [roundIndex, allPlayers, isFinalZeroRound, unsoldPlayers]);

  const currentPlayer = players[currentPlayerIndex];

  // Replace the existing handleSold, handleUnsold and handleRoundComplete with the following:

const handleSold = (teamName: string, amount: number) => {
  // update teams using functional updater to avoid stale state
  setTeams(prevTeams =>
    prevTeams.map(team =>
      team.name === teamName
        ? { ...team, purse: team.purse - amount, playerCount: team.playerCount + 1 }
        : team
    )
  );

  setSoldPlayers(prev => [...prev, { ...currentPlayer, team: teamName, soldPrice: amount }]);

  if (currentPlayerIndex < players.length - 1) {
    setCurrentPlayerIndex(ci => ci + 1);
  } else {
    // no unsold change here — call round complete using current unsoldPlayers
    handleRoundComplete();
  }
};

const handleUnsold = () => {
  // build the new unsold array first (so we can rely on its contents immediately)
  const newUnsold = [...unsoldPlayers, currentPlayer];
  // set it
  setUnsoldPlayers(newUnsold);

  if (currentPlayerIndex < players.length - 1) {
    setCurrentPlayerIndex(ci => ci + 1);
  } else {
    // pass the latest unsold list into round-complete logic so it doesn't read stale state
    handleRoundComplete(newUnsold);
  }
};

/**
 * Updated to accept an optional latestUnsold array so callers can pass in the newest unsold
 * (avoids relying on unsoldPlayers immediately after setUnsoldPlayers)
 */
const handleRoundComplete = (latestUnsold?: any[]) => {
  const unsoldToCheck = latestUnsold ?? unsoldPlayers;

  if (round === 1 && unsoldToCheck.length > 0) {
    setPlayers(unsoldToCheck);
    setUnsoldPlayers([]);
    setCurrentPlayerIndex(0);
    setRound(2);
  } else if (round === 2 && unsoldToCheck.length > 0) {
    setRound(3);
    // Lottery logic would go here
  } else {
    // if no unsold players, still advance round if needed
    if (round === 1) setRound(2);
    else if (round === 2) setRound(3);
  }
};
  const handleNext = () => {
    if (currentPlayerIndex < players.length - 1) setCurrentPlayerIndex(currentPlayerIndex + 1);
  };

  const handlePrevious = () => {
    if (currentPlayerIndex > 0) setCurrentPlayerIndex(currentPlayerIndex - 1);
  };

  const getTeamPlayers = (teamName: string) => soldPlayers.filter((p) => p.team === teamName);
  const getTeamTotalSpent = (teamName: string) => getTeamPlayers(teamName).reduce((t, p) => t + p.soldPrice, 0);

  const selectedTeamData = selectedTeam ? teams.find((t) => t.name === selectedTeam) : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <AuctionHeader
          round={isFinalZeroRound ? ROLE_ORDER.length + 1 : roundIndex + 1}
          totalPlayers={allPlayers.length}
          soldPlayers={soldPlayers.length}
          unsoldPlayers={unsoldPlayers.length}
        />

        {/* Layout: left (player image big), middle (auction), right (teams) */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* LEFT: Big player picture */}
          <div className="col-span-1">
            {currentPlayer ? (
              <PlayerCard
                name={currentPlayer.name}
                category={currentPlayer.category}
                basePrice={currentPlayer.basePrice}
                imageUrl={currentPlayer.imageUrl}
              />
            ) : (
              <div className="p-6 bg-card border-border rounded">No player</div>
            )}
          </div>

          {/* MIDDLE: Auction area (2 columns wide) */}
          <div className="col-span-2 space-y-6">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevious}
                disabled={currentPlayerIndex === 0}
                className="border-border hover:border-primary"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <div className="flex-1">
                <h3 className="text-xl font-semibold">{currentPlayer?.name ?? "No player"}</h3>
                <p className="text-sm text-muted-foreground">{currentPlayer?.category}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {isFinalZeroRound ? "Final Sale (0₹ allowed)" : `Role: ${ROLE_ORDER[roundIndex] ?? "Final"}`}
                </p>
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={handleNext}
                disabled={currentPlayerIndex === players.length - 1}
                className="border-border hover:border-primary"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <BiddingPanel
              currentPlayer={currentPlayer}
              teams={teams}
              onSold={handleSold}
              onUnsold={handleUnsold}
              allowZeroPurchase={isFinalZeroRound}
            />
          </div>

          {/* RIGHT: Teams */}
          <div className="col-span-1 space-y-4">
            <h3 className="text-2xl font-bold text-foreground">Teams</h3>
            <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2">
              {teams.map((team) => (
                <TeamCard
                  key={team.name}
                  name={team.name}
                  purse={team.purse}
                  playerCount={team.playerCount}
                  color={team.color}
                  onClick={() => setSelectedTeam(team.name)}
                />
              ))}
            </div>
          </div>
        </div>

        {selectedTeamData && (
          <TeamDetailsDialog
            open={selectedTeam !== null}
            onOpenChange={(open) => !open && setSelectedTeam(null)}
            teamName={selectedTeamData.name}
            teamColor={selectedTeamData.color}
            players={getTeamPlayers(selectedTeamData.name)}
            totalSpent={getTeamTotalSpent(selectedTeamData.name)}
            remainingPurse={selectedTeamData.purse}
          />
        )}
      </div>
    </div>
  );
};

export default Index;
