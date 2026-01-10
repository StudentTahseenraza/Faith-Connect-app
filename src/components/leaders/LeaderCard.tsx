import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tables } from "@/integrations/supabase/types";

type Leader = Tables<"profiles">;

interface LeaderCardProps {
  leader: Leader;
  isFollowing: boolean;
  onFollow: () => void;
  onUnfollow: () => void;
}

const getFaithBadgeClass = (faith: string | null) => {
  switch (faith) {
    case "christianity": return "faith-badge-christianity";
    case "islam": return "faith-badge-islam";
    case "judaism": return "faith-badge-judaism";
    case "hinduism": return "faith-badge-hinduism";
    case "buddhism": return "faith-badge-buddhism";
    default: return "faith-badge-other";
  }
};

const LeaderCard = ({ leader, isFollowing, onFollow, onUnfollow }: LeaderCardProps) => {
  const navigate = useNavigate();

  return (
    <div className="card-elevated p-4 animate-fade-in">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <button 
          onClick={() => navigate(`/leader/${leader.user_id}`)}
          className="flex-shrink-0"
        >
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
            {leader.avatar_url ? (
              <img src={leader.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary font-bold text-xl">
                {leader.name?.charAt(0) || "?"}
              </span>
            )}
          </div>
        </button>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <button 
            onClick={() => navigate(`/leader/${leader.user_id}`)}
            className="text-left"
          >
            <h3 className="font-semibold truncate">{leader.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
              {leader.bio || "Curabitu interdum sem turpis sed ornare metus auctordi."}
            </p>
          </button>
          
          <span className={cn("faith-badge", getFaithBadgeClass(leader.faith))}>
            {leader.faith || "Other"}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {isFollowing ? (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={onUnfollow}
                className="rounded-xl text-xs"
              >
                Following
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => navigate(`/messages/${leader.user_id}`)}
                className="rounded-xl"
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={onFollow}
              className="rounded-xl"
            >
              Follow
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaderCard;
