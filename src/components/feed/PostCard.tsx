import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Tables } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

type Post = Tables<"posts"> & {
  profiles?: Tables<"profiles"> | null;
  isLiked?: boolean;
  isSaved?: boolean;
};

interface PostCardProps {
  post: Post;
  onLike: () => void;
  onUnlike: () => void;
  onSave: () => void;
  onUnsave: () => void;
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

const PostCard = ({ post, onLike, onUnlike, onSave, onUnsave }: PostCardProps) => {
  const navigate = useNavigate();
  const profile = post.profiles;

  const handleLikeToggle = () => {
    if (post.isLiked) {
      onUnlike();
    } else {
      onLike();
    }
  };

  const handleSaveToggle = () => {
    if (post.isSaved) {
      onUnsave();
    } else {
      onSave();
    }
  };

  return (
    <div className="card-elevated p-4 post-card animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button 
          onClick={() => navigate(`/leader/${post.user_id}`)}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary font-bold text-lg">
                {profile?.name?.charAt(0) || "?"}
              </span>
            )}
          </div>
          <div className="text-left">
            <p className="font-semibold">{profile?.name || "Unknown Leader"}</p>
            <div className="flex items-center gap-2">
              <span className={cn("faith-badge", getFaithBadgeClass(profile?.faith))}>
                {profile?.faith || "Other"}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </span>
            </div>
          </div>
        </button>
        <button className="p-2 hover:bg-secondary rounded-full transition-colors">
          <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Content */}
      <p className="text-foreground mb-3 leading-relaxed">{post.content}</p>

      {/* Media */}
      {post.image_url && (
        <div className="rounded-xl overflow-hidden mb-3 bg-secondary">
          <img 
            src={post.image_url} 
            alt="" 
            className="w-full h-auto object-cover"
          />
        </div>
      )}

      {post.video_url && (
        <div className="rounded-xl overflow-hidden mb-3 bg-secondary">
          <video 
            src={post.video_url} 
            controls
            className="w-full h-auto"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="flex items-center gap-4">
          <button 
            onClick={handleLikeToggle}
            className="flex items-center gap-2 text-muted-foreground hover:text-destructive transition-colors"
          >
            <Heart 
              className={cn(
                "w-5 h-5 transition-all",
                post.isLiked && "fill-destructive text-destructive scale-110"
              )} 
            />
            <span className="text-sm">{post.likes_count}</span>
          </button>
          
          <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm">{post.comments_count}</span>
          </button>
          
          <button className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        <button 
          onClick={handleSaveToggle}
          className="text-muted-foreground hover:text-primary transition-colors"
        >
          <Bookmark 
            className={cn(
              "w-5 h-5 transition-all",
              post.isSaved && "fill-primary text-primary"
            )} 
          />
        </button>
      </div>
    </div>
  );
};

export default PostCard;
