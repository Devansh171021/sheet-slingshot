import React, { useState, useEffect, useMemo, useRef } from "react";
import { ChevronRight, ChevronLeft, X, Users, DollarSign, Shield, Target, Minus, Plus, Gavel } from "lucide-react";

// --- MOCK DATA (Updated with Roles) ---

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
  // Batsmen
  { id: 1, name: "Virat Kohli", role: "Batsman", basePrice: 20000000, imageUrl: "" },
  { id: 3, name: "Rohit Sharma", role: "Batsman", basePrice: 19000000, imageUrl: "" },
  { id: 9, name: "Shubman Gill", role: "Batsman", basePrice: 13000000, imageUrl: "" },
  // Bowlers
  { id: 2, name: "Jasprit Bumrah", role: "Bowler", basePrice: 18000000, imageUrl: "" },
  { id: 6, name: "Mohammed Shami", role: "Bowler", basePrice: 15000000, imageUrl: "" },
  { id: 10, name: "Yuzvendra Chahal", role: "Bowler", basePrice: 12000000, imageUrl: "" },
  // Allrounders
  { id: 5, name: "Ravindra Jadeja", role: "Allrounder", basePrice: 16000000, imageUrl: "" },
  { id: 8, name: "Hardik Pandya", role: "Allrounder", basePrice: 15000000, imageUrl: "" },
  // Wicket Keepers
  { id: 4, name: "KL Rahul", role: "Wicket Keeper", basePrice: 17000000, imageUrl: "" },
  { id: 7, name: "Rishabh Pant", role: "Wicket Keeper", basePrice: 14000000, imageUrl: "" },
];

// --- STYLES ---
// We'll define some shared styles for buttons and cards
const cardStyle = "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg transition-all";
const buttonBaseStyle = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";
const buttonPrimaryStyle = `${buttonBaseStyle} bg-blue-600 text-white hover:bg-blue-700 h-10 py-2 px-4`;
const buttonOutlineStyle = `${buttonBaseStyle} border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 h-10 py-2 px-4`;
const buttonIconStyle = `${buttonOutlineStyle} w-10 h-10`;
const buttonDestructiveStyle = `${buttonBaseStyle} bg-red-600 text-white hover:bg-red-700 h-10 py-2 px-4`;

// --- UI COMPONENTS ---

// Shadcn/ui Button Stand-in
const Button = ({ variant = "default", size = "default", className = "", children, ...props }) => {
  const sizeClass = size === "icon" ? "w-10 h-10" : "h-10 py-2 px-4";
  let variantClass = "";

  switch (variant) {
    case "outline":
      variantClass = "border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700";
      break;
    case "destructive":
      variantClass = "bg-red-600 text-white hover:bg-red-700";
      break;
    case "ghost":
      variantClass = "hover:bg-gray-100 dark:hover:bg-gray-700";
      break;
    default:
      variantClass = "bg-blue-600 text-white hover:bg-blue-700";
  }

  return (
    <button
      className={`${buttonBaseStyle} ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Auction Header Component
const AuctionHeader = ({ auctionStage, totalPlayers, soldPlayers, unsoldPlayers }) => (
  <div className={`${cardStyle} p-6`}>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-4xl font-extrabold text-blue-600 dark:text-blue-400">
        Cricket Auction 2025
      </h1>
      <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900 rounded-full">
        <Target className="w-6 h-6 text-blue-700 dark:text-blue-300" />
        <span className="text-xl font-bold text-blue-800 dark:text-blue-200">
          Current Round: {auctionStage}
        </span>
      </div>
    </div>
    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">Total Players</h3>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalPlayers}</p>
      </div>
      <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg">
        <h3 className="text-sm font-medium text-green-600 dark:text-green-300 uppercase">Players Sold</h3>
        <p className="text-3xl font-bold text-green-700 dark:text-green-200">{soldPlayers}</p>
      </div>
      <div className="p-4 bg-red-50 dark:bg-red-900 rounded-lg">
        <h3 className="text-sm font-medium text-red-600 dark:text-red-300 uppercase">Players Unsold</h3>
        <p className="text-3xl font-bold text-red-700 dark:text-red-200">{unsoldPlayers}</p>
      </div>
    </div>
  </div>
);

// Player Card Component
const PlayerCard = ({ name, role, basePrice, imageUrl }) => {
  const formatPrice = (price) => `₹ ${new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 3, notation: 'compact' }).format(price)}`;

  return (
    <div className={`${cardStyle} p-6`}>
      {/* Large Image Placeholder */}
      <div className="relative w-full h-80 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-6 overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <Users className="w-32 h-32 text-gray-400 dark:text-gray-500" />
        )}
        <div className="absolute top-4 left-4 bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">{role}</div>
      </div>
      
      {/* Player Details */}
      <div className="text-center">
        <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">{name}</h2>
        <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-300">
          <DollarSign className="w-5 h-5" />
          <span className="text-xl font-semibold">Base Price:</span>
          <span className="text-2xl font-bold text-green-600 dark:text-green-400">{formatPrice(basePrice)}</span>
        </div>
      </div>
    </div>
  );
};

// Bidding Panel Component
const BiddingPanel = ({ currentPlayer, teams, onSold, onUnsold, auctionStage }) => {
  const [currentBid, setCurrentBid] = useState(0);
  const [selectedTeam, setSelectedTeam] = useState(teams.length > 0 ? teams[0].name : "");

  const minBid = useMemo(() => {
    if (!currentPlayer) return 0;
    return auctionStage === 'Final Round' ? 0 : currentPlayer.basePrice;
  }, [currentPlayer, auctionStage]);

  useEffect(() => {
    if (currentPlayer) {
      setCurrentBid(minBid);
    }
  }, [currentPlayer, minBid]);

  if (!currentPlayer) {
    return (
      <div className={`${cardStyle} p-8 flex items-center justify-center h-full`}>
        <h3 className="text-2xl font-bold text-gray-500 dark:text-gray-400">
          {auctionStage === 'Auction Over' ? 'Auction Over' : 'Waiting for next player...'}
        </h3>
      </div>
    );
  }
  
  const isFinalZeroBid = auctionStage === 'Final Round' && currentBid === 0;

  // Teams that can afford the bid (or any team if it's a 0 CR final round bid)
  const eligibleTeams = teams.filter(team => 
    isFinalZeroBid ? true : team.purse >= currentBid
  );

  useEffect(() => {
    // If the selected team becomes ineligible, reset to the first eligible one
    if (!eligibleTeams.find(t => t.name === selectedTeam) && eligibleTeams.length > 0) {
      setSelectedTeam(eligibleTeams[0].name);
    } else if (eligibleTeams.length === 0 && !isFinalZeroBid) {
      setSelectedTeam(""); // No team can afford
    } else if (isFinalZeroBid && teams.length > 0 && selectedTeam === "") {
      setSelectedTeam(teams[0].name); // Reset to first team for 0 bid
    }
  }, [currentBid, eligibleTeams, selectedTeam, isFinalZeroBid, teams]);

  const formatPrice = (price) => `₹ ${new Intl.NumberFormat('en-IN').format(price)}`;

  const handleBidChange = (amount) => {
    setCurrentBid(prev => Math.max(minBid, prev + amount));
  };

  const handleSoldClick = () => {
    if (!selectedTeam) return;
    onSold(selectedTeam, currentBid);
  };
  
  const getBidIncrements = (base) => {
    if (base < 10000000) return 500000; // 5 Lakh
    if (base < 20000000) return 1000000; // 10 Lakh
    return 2000000; // 20 Lakh
  };
  
  const bidIncrement = getBidIncrements(currentBid);

  return (
    <div className={`${cardStyle} p-8 space-y-6`}>
      <h3 className="text-3xl font-bold text-center text-gray-900 dark:text-white">Bidding Panel</h3>
      
      {/* Current Bid Display */}
      <div className="text-center my-4">
        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">CURRENT BID</label>
        <div className="text-6xl font-extrabold text-blue-600 dark:text-blue-400">
          {formatPrice(currentBid)}
        </div>
        {auctionStage === 'Final Round' && <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Final Round: 0 CR Bids Allowed</p>}
      </div>

      {/* Bid Controls */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          variant="outline" 
          className="py-6 text-xl" 
          onClick={() => handleBidChange(-bidIncrement)}
          disabled={currentBid <= minBid}
        >
          <Minus className="w-5 h-5 mr-2" />
          - {formatPrice(bidIncrement)}
        </Button>
        <Button 
          variant="outline" 
          className="py-6 text-xl" 
          onClick={() => handleBidChange(bidIncrement)}
          disabled={!eligibleTeams.find(t => t.purse >= currentBid + bidIncrement) && !isFinalZeroBid}
        >
          <Plus className="w-5 h-5 mr-2" />
          + {formatPrice(bidIncrement)}
        </Button>
      </div>

      {/* Team Selection */}
      <div className="space-y-2">
        <label htmlFor="team-select" className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Assign to Team:
        </label>
        <select
          id="team-select"
          value={selectedTeam}
          onChange={(e) => setSelectedTeam(e.target.value)}
          className="block w-full p-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white"
        >
          {isFinalZeroBid ? (
             teams.map(team => (
              <option key={team.name} value={team.name}>
                {team.name} (Purse: {formatPrice(team.purse)})
              </option>
            ))
          ) : (
            eligibleTeams.map(team => (
              <option key={team.name} value={team.name}>
                {team.name} (Purse: {formatPrice(team.purse)})
              </option>
            ))
          )}
          {eligibleTeams.length === 0 && !isFinalZeroBid && <option value="">No teams can afford this bid</option>}
        </select>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Button
          variant="destructive"
          className="py-6 text-xl"
          onClick={onUnsold}
        >
          UNSOLD
        </Button>
        <Button
          className="py-6 text-xl bg-green-600 hover:bg-green-700"
          onClick={handleSoldClick}
          disabled={!selectedTeam}
        >
          <Gavel className="w-5 h-5 mr-2" />
          SOLD
        </Button>
      </div>
    </div>
  );
};

// Team Card Component
const TeamCard = ({ name, purse, playerCount, color, onClick }) => {
  const formatPrice = (price) => `₹ ${new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 3, notation: 'compact' }).format(price)}`;

  return (
    <div 
      className={`${cardStyle} p-5 cursor-pointer hover:shadow-xl hover:scale-[1.02]`}
      onClick={onClick}
      style={{ borderLeft: `6px solid ${color}` }}
    >
      <div className="flex justify-between items-center mb-2">
        <h4 className="text-lg font-bold text-gray-900 dark:text-white">{name}</h4>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-1">
          <Users className="w-4 h-4" /> {playerCount}
        </span>
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-400">
        <p className="font-semibold text-green-600 dark:text-green-400 text-lg">
          {formatPrice(purse)}
          <span className="text-xs text-gray-500 dark:text-gray-400"> remaining</span>
        </p>
      </div>
    </div>
  );
};

// Team Details Dialog (Modal) Component
const TeamDetailsDialog = ({ open, onOpenChange, teamName, teamColor, players, totalSpent, remainingPurse }) => {
  if (!open) return null;

  const formatPrice = (price) => `₹ ${new Intl.NumberFormat('en-IN').format(price)}`;
  
  return (
    // Backdrop
    <div 
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => onOpenChange(false)}
    >
      {/* Modal Content */}
      <div 
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()} // Prevent closing on content click
        style={{ borderTop: `8px solid ${teamColor}` }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b dark:border-gray-700">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">{teamName}</h2>
            <div className="flex gap-6 mt-2">
              <div className="text-green-600 dark:text-green-400">
                <span className="text-sm text-gray-500 dark:text-gray-400 block">Purse Left</span>
                <span className="text-lg font-bold">{formatPrice(remainingPurse)}</span>
              </div>
              <div className="text-red-600 dark:text-red-400">
                <span className="text-sm text-gray-500 dark:text-gray-400 block">Total Spent</span>
                <span className="text-lg font-bold">{formatPrice(totalSpent)}</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-full">
            <X className="w-6 h-6" />
          </Button>
        </div>
        
        {/* Player List */}
        <div className="p-6 overflow-y-auto space-y-3">
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
            Squad ({players.length} Players)
          </h3>
          {players.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No players acquired yet.</p>
          ) : (
            players.map((player, index) => (
              <div key={index} className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{player.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{player.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">{formatPrice(player.soldPrice)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Sold Price</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};


// --- MAIN APP COMPONENT ---

const ROLES_ORDER = ['Batsman', 'Bowler', 'Allrounder', 'Wicket Keeper'];

const App = () => {
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  // masterPlayerList holds all players and their status
  const [masterPlayerList, setMasterPlayerList] = useState(MOCK_PLAYERS.map(p => ({...p, status: 'available'})));
  
  const [auctionStage, setAuctionStage] = useState(ROLES_ORDER[0]); // 'Batsman', 'Bowler', ..., 'Final Round', 'Auction Over'
  
  // playersForAuction is the *currently* displayed list
  const [playersForAuction, setPlayersForAuction] = useState([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  
  const [unsoldPool, setUnsoldPool] = useState([]); // Accumulates unsold players for the final round
  const [soldPlayers, setSoldPlayers] = useState([]);
  
  const [selectedTeam, setSelectedTeam] = useState(null);
  const prevAuctionStageRef = useRef(auctionStage); // Add this ref to track stage changes

  // This effect filters the players based on the current auction stage
  useEffect(() => {
    let filtered = [];
    if (ROLES_ORDER.includes(auctionStage)) {
      filtered = masterPlayerList.filter(
        p => p.role === auctionStage && p.status === 'available'
      );
    } else if (auctionStage === 'Final Round') {
      // ONLY populate from unsoldPool when the stage *first* changes to Final Round
      if (prevAuctionStageRef.current !== 'Final Round') {
        filtered = unsoldPool;
        setUnsoldPool([]); // Clear the pool
      } else {
        // If effect re-runs (e.g. masterPlayerList changed during Final Round),
        // don't re-filter from the (now empty) unsoldPool.
        // The list is already set, and goToNextPlayer will handle the index.
        prevAuctionStageRef.current = auctionStage; // Update ref
        return; // Exit effect early
      }
    }
    
    setPlayersForAuction(filtered);
    setCurrentPlayerIndex(0);
    prevAuctionStageRef.current = auctionStage; // Update ref
  }, [auctionStage, masterPlayerList]); // Only depend on stage and master list

  const currentPlayer = playersForAuction[currentPlayerIndex];

  // --- Auction Logic Handlers ---

  const advanceToNextStage = () => {
    const currentRoleIndex = ROLES_ORDER.indexOf(auctionStage);
    
    if (currentRoleIndex !== -1 && currentRoleIndex < ROLES_ORDER.length - 1) {
      // Move to the next role
      setAuctionStage(ROLES_ORDER[currentRoleIndex + 1]);
    } else if (auctionStage !== 'Final Round' && auctionStage !== 'Auction Over') {
      // Just finished the last role. Check for unsold players.
      if (unsoldPool.length > 0) {
        setAuctionStage('Final Round');
      } else {
        setAuctionStage('Auction Over');
      }
    } else {
      // Just finished the final round
      setAuctionStage('Auction Over');
    }
  };
  
  const goToNextPlayer = () => {
    if (currentPlayerIndex < playersForAuction.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    } else {
      // End of this round's list
      advanceToNextStage();
    }
  };

  const handleSold = (teamName, amount) => {
    if (!currentPlayer) return;

    // Final round 0 CR sales don't deduct from purse
    const cost = (auctionStage === 'Final Round' && amount === 0) ? 0 : amount;

    const updatedTeams = teams.map(team =>
      team.name === teamName
        ? { ...team, purse: team.purse - cost, playerCount: team.playerCount + 1 }
        : team
    );
    setTeams(updatedTeams);

    const soldPlayerInfo = { ...currentPlayer, team: teamName, soldPrice: amount };
    setSoldPlayers([...soldPlayers, soldPlayerInfo]);

    // Update master list
    setMasterPlayerList(prevList => prevList.map(p => 
      p.id === currentPlayer.id ? {...p, status: 'sold'} : p
    ));
    
    goToNextPlayer();
  };

  const handleUnsold = () => {
    if (!currentPlayer) return;
    
    if (auctionStage !== 'Final Round') {
      // Add to pool for final round
      setUnsoldPool([...unsoldPool, currentPlayer]);
    }
    
    // Update master list
    setMasterPlayerList(prevList => prevList.map(p => 
      p.id === currentPlayer.id ? {...p, status: 'unsold'} : p
    ));
    
    goToNextPlayer();
  };

  // --- Player Navigation ---

  const handleNext = () => {
    if (currentPlayerIndex < playersForAuction.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentPlayerIndex > 0) {
      setCurrentPlayerIndex(currentPlayerIndex - 1);
    }
  };

  // --- Team Details Logic ---

  const getTeamPlayers = (teamName) => {
    return soldPlayers.filter(player => player.team === teamName);
  };

  const getTeamTotalSpent = (teamName) => {
    const teamPlayers = getTeamPlayers(teamName);
    return teamPlayers.reduce((total, player) => total + player.soldPrice, 0);
  };

  const selectedTeamData = selectedTeam
    ? teams.find(t => t.name === selectedTeam)
    : null;
    
  const totalUnsold = masterPlayerList.filter(p => p.status === 'unsold').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <AuctionHeader
          auctionStage={auctionStage}
          totalPlayers={masterPlayerList.length}
          soldPlayers={soldPlayers.length}
          unsoldPlayers={totalUnsold}
        />

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* --- Column 1: Player Card (Left) --- */}
          <div className="lg:col-span-1 space-y-6">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={handlePrevious}
                disabled={currentPlayerIndex === 0}
                className="border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              
              <div className="flex-1 text-center">
                 <span className="text-sm text-gray-500 dark:text-gray-400">
                  Player {currentPlayerIndex + 1} of {playersForAuction.length} ({auctionStage})
                 </span>
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={handleNext}
                disabled={currentPlayerIndex === playersForAuction.length - 1}
                className="border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
            
            {currentPlayer ? (
              <PlayerCard
                name={currentPlayer.name}
                role={currentPlayer.role}
                basePrice={currentPlayer.basePrice}
                imageUrl={currentPlayer.imageUrl}
              />
            ) : (
               <div className={`${cardStyle} p-8 flex items-center justify-center h-[500px]`}>
                <h3 className="text-2xl font-bold text-gray-500 dark:text-gray-400 text-center">
                  {auctionStage === 'Auction Over' ? 'Auction is Over!' : 'Loading players for next round...'}
                </h3>
              </div>
            )}
          </div>

          {/* --- Column 2: Bidding Panel (Middle) --- */}
          <div className="lg:col-span-1 space-y-6">
            <BiddingPanel
              currentPlayer={currentPlayer}
              teams={teams}
              onSold={handleSold}
              onUnsold={handleUnsold}
              auctionStage={auctionStage}
            />
          </div>

          {/* --- Column 3: Team Details (Right) --- */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white">Teams</h3>
            <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2 rounded-lg">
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

        {/* Modal Dialog */}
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

export default App;

