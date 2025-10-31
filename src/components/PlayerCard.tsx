import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

interface PlayerCardProps {
  name: string;
  category: string;
  basePrice: number;
  imageUrl?: string;
  status?: "sold" | "unsold" | "available";
}

const PlayerCard = ({ name, category, basePrice, imageUrl, status = "available" }: PlayerCardProps) => {
  const getStatusColor = () => {
    switch (status) {
      case "sold":
        return "bg-success/20 text-success border-success/50";
      case "unsold":
        return "bg-destructive/20 text-destructive border-destructive/50";
      default:
        return "bg-muted/20 text-muted-foreground border-muted/50";
    }
  };

  return (
    <Card className="bg-gradient-card border-border/50 shadow-card hover:shadow-glow transition-shadow h-full">
      <div className="p-6 space-y-6">
        {/* Large Player Image */}
        <div className="flex justify-center">
          <div className="w-64 h-64 rounded-2xl bg-muted flex items-center justify-center overflow-hidden border-4 border-primary/30 shadow-glow">
            {imageUrl ? (
              <img 
                src={imageUrl} 
                alt={name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
            ) : null}
            <User className={`w-32 h-32 text-muted-foreground ${imageUrl ? 'hidden' : ''}`} />
          </div>
        </div>

        {/* Player Info */}
        <div className="text-center space-y-3">
          {status !== "available" && (
            <div className="flex justify-center">
              <Badge className={getStatusColor()}>
                {status.toUpperCase()}
              </Badge>
            </div>
          )}
          
          <div>
            <h3 className="text-3xl font-bold text-foreground">{name}</h3>
            <p className="text-muted-foreground mt-1">{category}</p>
          </div>
          
          <div className="pt-4 border-t border-border">
            <p className="text-2xl font-bold text-accent">
              ₹{(basePrice / 10000000).toFixed(2)} Cr
            </p>
            <p className="text-sm text-muted-foreground">Base Price</p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PlayerCard;
