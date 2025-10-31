import { useState } from "react";
import TeamCard from "@/components/TeamCard";
import PlayerCard from "@/components/PlayerCard";
import BiddingPanel from "@/components/BiddingPanel";
import AuctionHeader from "@/components/AuctionHeader";
import TeamDetailsDialog from "@/components/TeamDetailsDialog";
import SheetsConfig from "@/components/SheetsConfig";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft } from "lucide-react";

// Mock data - will be replaced with Google Sheets data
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

const MOCK_PLAYERS = [
  { id: 1, name: "Virat Kohli", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Batsman", basePrice: 20000000, imageUrl: "" },
  { id: 2, name: "Jasprit Bumrah", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Bowler", basePrice: 18000000, imageUrl: "" },
  { id: 3, name: "Rohit Sharma", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Batsman", basePrice: 19000000, imageUrl: "" },
  { id: 4, name: "KL Rahul", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Wicket Keeper", basePrice: 17000000, imageUrl: "" },
  { id: 5, name: "Ravindra Jadeja", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Allrounder", basePrice: 16000000, imageUrl: "" },
  { id: 6, name: "Mohammed Shami", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Bowler", basePrice: 15000000, imageUrl: "" },
  { id: 7, name: "Rishabh Pant", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Wicket Keeper", basePrice: 14000000, imageUrl: "" },
  { id: 8, name: "Hardik Pandya", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Allrounder", basePrice: 15000000, imageUrl: "" },
  { id: 9, name: "Shubman Gill", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Batsman", basePrice: 13000000, imageUrl: "" },
  { id: 10, name: "Yuzvendra Chahal", category: "Men (Above 14 to Everyone who wants to Play in open)", role: "Bowler", basePrice: 12000000, imageUrl: "" },
];

const Index = () => {
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [allPlayers, setAllPlayers] = useState(MOCK_PLAYERS);
  const [players, setPlayers] = useState<any[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [soldPlayers, setSoldPlayers] = useState<any[]>([]);
  const [unsoldPlayers, setUnsoldPlayers] = useState<any[]>([]);
  const [round, setRound] = useState(1);
  const [currentRole, setCurrentRole] = useState<string>("Batsman");
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(true);

  const roles = ["Batsman", "Bowler", "Allrounder", "Wicket Keeper"];

  // Initialize players by role for round 1
  useState(() => {
    if (allPlayers.length > 0) {
      const batsmanPlayers = allPlayers.filter(p => p.role === "Batsman");
      setPlayers(batsmanPlayers);
      setShowConfig(false);
    }
  });

  const handleLoadPlayers = (loadedPlayers: any[]) => {
    setAllPlayers(loadedPlayers);
    const batsmanPlayers = loadedPlayers.filter(p => p.role === "Batsman");
    setPlayers(batsmanPlayers);
    setShowConfig(false);
    setCurrentPlayerIndex(0);
    setSoldPlayers([]);
    setUnsoldPlayers([]);
    setRound(1);
    setCurrentRole("Batsman");
    setTeams(INITIAL_TEAMS);
  };

  const currentPlayer = players[currentPlayerIndex];

  const handleSold = (teamName: string, amount: number) => {
    const updatedTeams = teams.map(team => 
      team.name === teamName 
        ? { ...team, purse: team.purse - amount, playerCount: team.playerCount + 1 }
        : team
    );
    setTeams(updatedTeams);

    setSoldPlayers([...soldPlayers, { ...currentPlayer, team: teamName, soldPrice: amount }]);
    
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      handleRoleComplete();
    }
  };

  const handleUnsold = () => {
    setUnsoldPlayers([...unsoldPlayers, currentPlayer]);
    
    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      handleRoleComplete();
    }
  };

  const handleRoleComplete = () => {
    const currentRoleIndex = roles.indexOf(currentRole);
    
    if (currentRoleIndex < roles.length - 1) {
      // Move to next role in same round
      const nextRole = roles[currentRoleIndex + 1];
      setCurrentRole(nextRole);
      const nextRolePlayers = round === 1 
        ? allPlayers.filter(p => p.role === nextRole)
        : unsoldPlayers.filter(p => p.role === nextRole);
      setPlayers(nextRolePlayers);
      setCurrentPlayerIndex(0);
    } else {
      // All roles complete, move to next round
      if (round === 1 && unsoldPlayers.length > 0) {
        setRound(2);
        setCurrentRole("Batsman");
        const batsmanUnsold = unsoldPlayers.filter(p => p.role === "Batsman");
        setPlayers(batsmanUnsold);
        setUnsoldPlayers([]);
        setCurrentPlayerIndex(0);
      } else if (round === 2 && unsoldPlayers.length > 0) {
        setRound(3);
        setCurrentRole("Batsman");
        const batsmanUnsold = unsoldPlayers.filter(p => p.role === "Batsman");
        setPlayers(batsmanUnsold);
        setUnsoldPlayers([]);
        setCurrentPlayerIndex(0);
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

  const getTeamPlayers = (teamName: string) => {
    return soldPlayers.filter(player => player.team === teamName);
  };

  const getTeamTotalSpent = (teamName: string) => {
    const teamPlayers = getTeamPlayers(teamName);
    return teamPlayers.reduce((total, player) => total + player.soldPrice, 0);
  };

  const selectedTeamData = selectedTeam 
    ? teams.find(t => t.name === selectedTeam)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {showConfig ? (
          <SheetsConfig onLoadPlayers={handleLoadPlayers} />
        ) : (
          <>
            <AuctionHeader
              round={round}
              totalPlayers={allPlayers.length}
              soldPlayers={soldPlayers.length}
              unsoldPlayers={unsoldPlayers.length}
            />

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Player Card - Left (Large) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevious}
                disabled={currentPlayerIndex === 0}
                className="border-border hover:border-primary"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h3 className="text-xl font-bold text-foreground">Current Player</h3>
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
            
            {currentPlayer && (
              <PlayerCard
                name={currentPlayer.name}
                category={currentPlayer.category}
                basePrice={currentPlayer.basePrice}
                imageUrl={currentPlayer.imageUrl}
              />
            )}
          </div>

          {/* Bidding Panel - Middle */}
          <div className="lg:col-span-4">
            <h3 className="text-xl font-bold text-foreground mb-4">Auction Controls</h3>
            <BiddingPanel
              currentPlayer={currentPlayer}
              teams={teams}
              onSold={handleSold}
              onUnsold={handleUnsold}
              round={round}
            />
          </div>

          {/* Teams - Right */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xl font-bold text-foreground">Teams</h3>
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
          </>
        )}
      </div>
    </div>
  );
};

export default Index;
