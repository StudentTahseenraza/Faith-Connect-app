import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MessageCircle, Grid, Film } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tables } from "@/integrations/supabase/types";
import PostCard from "@/components/feed/PostCard";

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

type Post = Tables<"posts"> & {
  profiles?: Tables<"profiles"> | null;
  isLiked?: boolean;
  isSaved?: boolean;
};

const LeaderProfile = () => {
  const { leaderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [leader, setLeader] = useState<Tables<"profiles"> | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<"posts" | "reels">("posts");
  const [loading, setLoading] = useState(true);
  const [followersCount, setFollowersCount] = useState(0);

  useEffect(() => {
    if (leaderId) {
      fetchLeader();
      fetchPosts();
      checkFollowStatus();
      fetchFollowersCount();
    }
  }, [leaderId, user]);

  const fetchLeader = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", leaderId)
      .single();

    setLeader(data);
  };

  const fetchPosts = async () => {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .eq("user_id", leaderId)
      .order("created_at", { ascending: false });

    setPosts((data || []).map((p) => ({ ...p, profiles: leader })));
    setLoading(false);
  };

  const checkFollowStatus = async () => {
    if (!user || !leaderId) return;

    const { data } = await supabase
      .from("followers")
      .select("id")
      .eq("follower_id", user.id)
      .eq("following_id", leaderId)
      .single();

    setIsFollowing(!!data);
  };

  const fetchFollowersCount = async () => {
    const { count } = await supabase
      .from("followers")
      .select("*", { count: "exact", head: true })
      .eq("following_id", leaderId);

    setFollowersCount(count || 0);
  };

  const handleFollow = async () => {
    if (!user || !leaderId) return;

    if (isFollowing) {
      await supabase
        .from("followers")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", leaderId);
      setIsFollowing(false);
      setFollowersCount((prev) => Math.max(0, prev - 1));
    } else {
      await supabase.from("followers").insert({
        follower_id: user.id,
        following_id: leaderId,
      });
      setIsFollowing(true);
      setFollowersCount((prev) => prev + 1);
    }
  };

  const filteredPosts = posts.filter((post) => 
    activeTab === "reels" ? post.is_reel : !post.is_reel
  );

  return (
    <div className="mobile-container min-h-screen pb-20">
      {/* Header */}
      <div className="flex items-center gap-4 p-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 hover:bg-secondary rounded-xl transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-semibold">{leader?.name || "Loading..."}</h1>
      </div>

      {/* Profile Info */}
      <div className="px-4 pb-6">
        <div className="flex items-start gap-6 mb-6">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
            {leader?.avatar_url ? (
              <img src={leader.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary font-bold text-3xl">
                {leader?.name?.charAt(0) || "?"}
              </span>
            )}
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold mb-1">{leader?.name}</h2>
            <span className={cn("faith-badge", getFaithBadgeClass(leader?.faith))}>
              {leader?.faith || "Other"}
            </span>
            <p className="text-muted-foreground text-sm mt-2 line-clamp-3">
              {leader?.bio || "Sharing wisdom and guidance for spiritual growth."}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-8 mb-6 text-center">
          <div>
            <p className="text-xl font-bold">{posts.filter(p => !p.is_reel).length}</p>
            <p className="text-sm text-muted-foreground">Posts</p>
          </div>
          <div>
            <p className="text-xl font-bold">{followersCount}</p>
            <p className="text-sm text-muted-foreground">Followers</p>
          </div>
          <div>
            <p className="text-xl font-bold">{posts.filter(p => p.is_reel).length}</p>
            <p className="text-sm text-muted-foreground">Reels</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={handleFollow}
            variant={isFollowing ? "outline" : "default"}
            className="flex-1 h-11 rounded-xl"
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
          <Button
            onClick={() => navigate(`/messages/${leaderId}`)}
            variant="secondary"
            className="flex-1 h-11 rounded-xl"
            disabled={!isFollowing}
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Message
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("posts")}
          className={cn(
            "flex-1 py-3 flex items-center justify-center gap-2 transition-colors border-b-2",
            activeTab === "posts"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground"
          )}
        >
          <Grid className="w-5 h-5" />
          <span>Posts</span>
        </button>
        <button
          onClick={() => setActiveTab("reels")}
          className={cn(
            "flex-1 py-3 flex items-center justify-center gap-2 transition-colors border-b-2",
            activeTab === "reels"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground"
          )}
        >
          <Film className="w-5 h-5" />
          <span>Reels</span>
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No {activeTab} yet.
            </p>
          </div>
        ) : activeTab === "posts" ? (
          filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={() => {}}
              onUnlike={() => {}}
              onSave={() => {}}
              onUnsave={() => {}}
            />
          ))
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {filteredPosts.map((reel) => (
              <div
                key={reel.id}
                className="aspect-[9/16] rounded-xl overflow-hidden bg-secondary relative"
              >
                {reel.video_url ? (
                  <video src={reel.video_url} className="w-full h-full object-cover" />
                ) : reel.image_url ? (
                  <img src={reel.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4">
                    <p className="text-sm text-center">{reel.content}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderProfile;
