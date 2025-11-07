
// src/components/BiddingPanel.tsx
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Gavel, XCircle, User, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { CategoryType } from "@/config/categories";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface BiddingPanelProps {
  currentPlayer: {
    name: string;
    category: string;
    basePrice: number;
    imageUrl?: string;
  } | null;
  teams: Array<{ name: string; purse: number }>;
  onSold: (teamName: string, amount: number) => void;
  onUnsold: () => void;
  allowZeroPurchase?: boolean;
  category?: CategoryType;
  constraintInfo?: (teamName: string, bidAmount?: number) => { canBuy: boolean; reason?: string } | null;
}

const BiddingPanel = ({ 
  currentPlayer, 
  teams, 
  onSold, 
  onUnsold, 
  allowZeroPurchase = false,
  category,
  constraintInfo 
}: BiddingPanelProps) => {
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [bidAmount, setBidAmount] = useState<string>("");

  // Get constraint info for selected team (re-evaluate when bid amount changes)
  const amountVal = bidAmount ? parseFloat(bidAmount) : undefined;
  const constraint = selectedTeam && constraintInfo ? constraintInfo(selectedTeam, amountVal) : null;
  const canBuy = constraint?.canBuy ?? true;
  const constraintReason = constraint?.reason;

  const handleSold = () => {
    if (!selectedTeam) {
      toast.error("Please select a team");
      return;
    }

    const amountVal = bidAmount ? parseFloat(bidAmount) : 0;

    // Check constraints (with bid amount)
    if (constraintInfo) {
      const constraint = constraintInfo(selectedTeam, amountVal);
      if (constraint && !constraint.canBuy) {
        toast.error(constraint.reason || "Cannot buy this player due to auction constraints");
        return;
      }
    }

    // If zero purchases are not allowed, require > 0
    if (!allowZeroPurchase && (!bidAmount || amountVal <= 0)) {
      toast.error("Please enter a valid bid amount");
      return;
    }

    // Enforce minimum bid of 5000 points for all categories
    if (amountVal > 0 && amountVal < 5000) {
      toast.error("Minimum bid amount is 5,000 points");
      return;
    }

    const team = teams.find(t => t.name === selectedTeam);

    if (team && amountVal > team.purse) {
      toast.error("Team doesn't have enough points!");
      return;
    }

    onSold(selectedTeam, amountVal);
    setSelectedTeam("");
    setBidAmount("");
    toast.success(`${currentPlayer?.name} sold to ${selectedTeam}!`);
  };

  const handleUnsold = () => {
    onUnsold();
    setSelectedTeam("");
    setBidAmount("");
    toast.info(`${currentPlayer?.name} went unsold`);
  };

  if (!currentPlayer) {
    return (
      <Card className="bg-gradient-card border-border p-8 text-center">
        <p className="text-muted-foreground">No player selected</p>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card border-border/50 shadow-card">
      <div className="p-8 space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center overflow-hidden border-4 border-primary/30 shadow-glow">
              {currentPlayer.imageUrl ? (
                <img
                  src={currentPlayer.imageUrl}
                  alt={currentPlayer.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <User className={`w-16 h-16 text-muted-foreground ${currentPlayer.imageUrl ? 'hidden' : ''}`} />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-foreground">{currentPlayer.name}</h2>
            <p className="text-muted-foreground">{currentPlayer.category}</p>
            <p className="text-xl font-semibold text-accent mt-2">
              Base: {currentPlayer.basePrice || 500} Points
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="team">Select Team</Label>
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger id="team" className="bg-input border-border">
                <SelectValue placeholder="Choose team" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border z-50">
                {teams.map((team) => (
                  <SelectItem key={team.name} value={team.name}>
                    {team.name} - {team.purse.toLocaleString()} Points
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Constraint Warning */}
          {selectedTeam && constraintReason && !canBuy && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/50">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                {constraintReason}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="amount">Bid Amount (in Points)</Label>
            <Input
              id="amount"
              type="number"
              step="1"
              min="5000"
              placeholder={allowZeroPurchase ? "Enter points (min 5,000)" : "Enter points (min 5,000)"}
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              className="bg-input border-border text-foreground"
            />
            <p className="text-xs text-muted-foreground">Minimum bid: 5,000 points</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4">
          <Button
            onClick={handleSold}
            disabled={!canBuy || !selectedTeam}
            className="bg-gradient-primary hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Gavel className="w-4 h-4 mr-2" />
            SOLD
          </Button>
          <Button
            onClick={handleUnsold}
            variant="destructive"
            className="bg-destructive hover:bg-destructive/90"
          >
            <XCircle className="w-4 h-4 mr-2" />
            UNSOLD
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default BiddingPanel;
