import { useState, useEffect, useRef } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { supabase } from "@/integrations/supabase/client";
import { Heart, MessageCircle, Bookmark, Share2, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tables } from "@/integrations/supabase/types";

type Reel = Tables<"posts"> & {
  profiles?: Tables<"profiles"> | null;
  isLiked?: boolean;
  isSaved?: boolean;
};

const Reels = () => {
  const [reels, setReels] = useState<Reel[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("is_reel", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const authorIds = [...new Set(data?.map((p) => p.user_id) || [])];
      const { data: profiles } = await supabase.from("profiles").select("*").in("user_id", authorIds);
      const profileMap = new Map(profiles?.map((p) => [p.user_id, p]));

      setReels((data || []).map((r) => ({ ...r, profiles: profileMap.get(r.user_id) || null })));
    } catch (error) {
      console.error("Error fetching reels:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = () => {
    if (containerRef.current) {
      const scrollTop = containerRef.current.scrollTop;
      const height = containerRef.current.clientHeight;
      const newIndex = Math.round(scrollTop / height);
      setCurrentIndex(newIndex);
    }
  };

  if (loading) {
    return (
      <AppLayout hideNav>
        <div className="min-h-screen flex items-center justify-center bg-black">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (reels.length === 0) {
    return (
      <AppLayout>
        <div className="min-h-screen flex flex-col items-center justify-center px-4">
          <p className="text-muted-foreground text-center">
            No reels yet. Check back soon for inspirational content!
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout hideNav>
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="h-screen overflow-y-scroll snap-y snap-mandatory"
        style={{ scrollBehavior: "smooth" }}
      >
        {reels.map((reel, index) => (
          <div 
            key={reel.id}
            className="h-screen snap-start relative bg-black"
          >
            {/* Video/Image */}
            {reel.video_url ? (
              <video
                src={reel.video_url}
                className="w-full h-full object-cover"
                loop
                muted={muted}
                autoPlay={index === currentIndex}
                playsInline
              />
            ) : reel.image_url ? (
              <img
                src={reel.image_url}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-primary/20 to-primary/40 flex items-center justify-center">
                <p className="text-white text-xl text-center px-8">{reel.content}</p>
              </div>
            )}

            {/* Gradient overlay */}
            <div className="reel-gradient absolute inset-0" />

            {/* Content */}
            <div className="absolute bottom-20 left-4 right-16 text-white">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                  {reel.profiles?.avatar_url ? (
                    <img src={reel.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-bold">{reel.profiles?.name?.charAt(0)}</span>
                  )}
                </div>
                <span className="font-semibold">{reel.profiles?.name}</span>
                <button className="ml-2 px-4 py-1 border border-white rounded-lg text-sm hover:bg-white/10">
                  Follow
                </button>
              </div>
              <p className="text-sm line-clamp-2">{reel.content}</p>
            </div>

            {/* Actions */}
            <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6">
              <button className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <Heart className={cn("w-6 h-6", reel.isLiked && "fill-red-500 text-red-500")} />
                </div>
                <span className="text-white text-xs">{reel.likes_count}</span>
              </button>

              <button className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-white text-xs">{reel.comments_count}</span>
              </button>

              <button className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <Bookmark className={cn("w-6 h-6 text-white", reel.isSaved && "fill-white")} />
                </div>
              </button>

              <button className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <Share2 className="w-6 h-6 text-white" />
                </div>
              </button>

              <button 
                onClick={() => setMuted(!muted)}
                className="flex flex-col items-center gap-1"
              >
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  {muted ? (
                    <VolumeX className="w-6 h-6 text-white" />
                  ) : (
                    <Volume2 className="w-6 h-6 text-white" />
                  )}
                </div>
              </button>
            </div>

            {/* Header */}
            <div className="absolute top-12 left-0 right-0 px-4 flex items-center justify-center">
              <h1 className="text-white font-semibold text-lg">Reels</h1>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
};

export default Reels;
