import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Trophy, Sparkles } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  const categories = [
    {
      id: "men",
      name: "Men's Auction",
      description: "8 teams, 72 players with Group A/B slot system",
      icon: Trophy,
      color: "from-blue-500 to-cyan-500",
      route: "/auction/men",
    },
    {
      id: "women",
      name: "Women's Auction",
      description: "4 teams, Group A/B with 3 player limit per team",
      icon: Sparkles,
      color: "from-pink-500 to-rose-500",
      route: "/auction/women",
    },
    {
      id: "veterans",
      name: "Veterans Auction",
      description: "4 teams, open auction with no restrictions",
      icon: Users,
      color: "from-purple-500 to-indigo-500",
      route: "/auction/veterans",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="container max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
            Cricket Player Auction
          </h1>
          <p className="text-xl text-muted-foreground">
            Select a category to begin the auction
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Card
                key={category.id}
                className="bg-gradient-card border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-glow cursor-pointer group"
                onClick={() => navigate(category.route)}
              >
                <div className="p-8 space-y-6">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${category.color} flex items-center justify-center mx-auto group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <div className="text-center space-y-2">
                    <h2 className="text-2xl font-bold text-foreground">
                      {category.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  </div>

                  <Button
                    className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(category.route);
                    }}
                  >
                    Start Auction
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Landing;


