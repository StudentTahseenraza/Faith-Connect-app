import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, Users } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="mobile-container min-h-screen flex flex-col items-center justify-center px-6 py-12">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background -z-10" />
      
      {/* Logo and branding */}
      <div className="flex flex-col items-center text-center mb-12 animate-fade-in">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mb-6 shadow-glow">
          <Heart className="w-12 h-12 text-primary-foreground" fill="currentColor" />
        </div>
        <h1 className="text-4xl font-bold text-foreground mb-3">
          Faith<span className="text-primary">Connect</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-xs leading-relaxed">
          A platform where Worshipers connect with their Religious Leaders.
        </p>
      </div>

      {/* Decorative elements */}
      <div className="flex items-center gap-4 mb-12 opacity-60">
        <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-primary/50" />
        <div className="w-2 h-2 rounded-full bg-primary/50" />
        <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-primary/50" />
      </div>

      {/* CTA Buttons */}
      <div className="w-full max-w-xs space-y-4 animate-slide-up">
        <Button
          onClick={() => navigate("/auth?role=worshiper")}
          className="w-full h-14 text-lg font-semibold rounded-2xl bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all"
        >
          <Users className="w-5 h-5 mr-2" />
          Continue as Worshiper
        </Button>
        
        <Button
          onClick={() => navigate("/auth?role=leader")}
          variant="outline"
          className="w-full h-14 text-lg font-semibold rounded-2xl border-2 border-primary text-primary hover:bg-primary/5 transition-all"
        >
          <Heart className="w-5 h-5 mr-2" />
          Continue as Religious Leader
        </Button>
      </div>

      {/* Footer text */}
      <p className="mt-12 text-sm text-muted-foreground text-center">
        Join a community of faith and inspiration
      </p>
    </div>
  );
};

export default Landing;
