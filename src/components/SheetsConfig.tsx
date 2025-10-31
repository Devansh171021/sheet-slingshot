import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

interface SheetsConfigProps {
  onLoadPlayers: (players: any[]) => void;
}

const SheetsConfig = ({ onLoadPlayers }: SheetsConfigProps) => {
  const [apiKey, setApiKey] = useState("");
  const [sheetId, setSheetId] = useState("");
  const [sheetName, setSheetName] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPlayersFromSheets = async () => {
    if (!apiKey || !sheetId || !sheetName) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${sheetName}?key=${apiKey}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error("Failed to fetch data from Google Sheets");
      }

      const data = await response.json();
      const rows = data.values;

      if (!rows || rows.length === 0) {
        toast.error("No data found in sheet");
        return;
      }

      // Assuming first row is headers
      const headers = rows[0];
      const nameIndex = headers.findIndex((h: string) => h.toLowerCase().includes("name"));
      const categoryIndex = headers.findIndex((h: string) => h.toLowerCase().includes("category"));
      const roleIndex = headers.findIndex((h: string) => h.toLowerCase().includes("role"));
      const priceIndex = headers.findIndex((h: string) => h.toLowerCase().includes("price") || h.toLowerCase().includes("base"));
      const imageIndex = headers.findIndex((h: string) => h.toLowerCase().includes("image") || h.toLowerCase().includes("url"));

      const players = rows.slice(1).map((row: any[], index: number) => ({
        id: index + 1,
        name: row[nameIndex] || "",
        category: row[categoryIndex] || "Men (Above 14 to Everyone who wants to Play in open)",
        role: row[roleIndex] || "Batsman",
        basePrice: parseInt(row[priceIndex]) || 0,
        imageUrl: row[imageIndex] || "",
      }));

      onLoadPlayers(players);
      toast.success(`Loaded ${players.length} players from Google Sheets!`);
    } catch (error) {
      console.error("Error fetching from Google Sheets:", error);
      toast.error("Failed to load players from Google Sheets");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-gradient-card border-border/50 shadow-card p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <FileSpreadsheet className="w-5 h-5 text-primary" />
          <h3 className="text-xl font-bold text-foreground">Google Sheets Configuration</h3>
        </div>

        <div className="space-y-2">
          <Label htmlFor="apiKey">Google Sheets API Key</Label>
          <Input
            id="apiKey"
            type="text"
            placeholder="Enter your API key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="bg-input border-border text-foreground"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sheetId">Sheet ID</Label>
          <Input
            id="sheetId"
            type="text"
            placeholder="Enter sheet ID from URL"
            value={sheetId}
            onChange={(e) => setSheetId(e.target.value)}
            className="bg-input border-border text-foreground"
          />
          <p className="text-xs text-muted-foreground">
            From URL: docs.google.com/spreadsheets/d/<span className="text-primary">SHEET_ID</span>/edit
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sheetName">Sheet/Tab Name</Label>
          <Input
            id="sheetName"
            type="text"
            placeholder="e.g., Players"
            value={sheetName}
            onChange={(e) => setSheetName(e.target.value)}
            className="bg-input border-border text-foreground"
          />
        </div>

        <Button
          onClick={fetchPlayersFromSheets}
          disabled={loading}
          className="w-full bg-gradient-primary hover:opacity-90"
        >
          {loading ? "Loading..." : "Load Players from Sheets"}
        </Button>

        <div className="text-xs text-muted-foreground space-y-1 mt-4 p-3 bg-muted/50 rounded-md">
          <p className="font-semibold">Required Sheet Columns:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Name</li>
            <li>Category</li>
            <li>Role (Batsman/Bowler/Allrounder/Wicket Keeper)</li>
            <li>Base Price (in rupees)</li>
            <li>Image URL (Google Drive direct link)</li>
          </ul>
        </div>
      </div>
    </Card>
  );
};

export default SheetsConfig;
