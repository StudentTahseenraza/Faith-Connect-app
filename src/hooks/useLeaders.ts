import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Tables } from "@/integrations/supabase/types";

type Leader = Tables<"profiles">;

export const useLeaders = (viewType: "my-leaders" | "explore" = "explore") => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [viewType, user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Get current user's following list
      if (user) {
        const { data: followingData } = await supabase
          .from("followers")
          .select("following_id")
          .eq("follower_id", user.id);

        setFollowing(new Set(followingData?.map((f) => f.following_id) || []));
      }

      let query = supabase
        .from("profiles")
        .select("*")
        .eq("role", "leader")
        .order("name");

      if (viewType === "my-leaders" && user) {
        const { data: followingData } = await supabase
          .from("followers")
          .select("following_id")
          .eq("follower_id", user.id);

        const followingIds = followingData?.map((f) => f.following_id) || [];

        if (followingIds.length === 0) {
          setLeaders([]);
          setLoading(false);
          return;
        }

        query = query.in("user_id", followingIds);
      }

      const { data, error } = await query;

      if (error) throw error;
      setLeaders(data || []);
    } catch (error) {
      console.error("Error fetching leaders:", error);
    } finally {
      setLoading(false);
    }
  };

  const followLeader = async (leaderId: string) => {
    if (!user) return;

    try {
      await supabase.from("followers").insert({
        follower_id: user.id,
        following_id: leaderId,
      });

      setFollowing((prev) => new Set([...prev, leaderId]));
    } catch (error) {
      console.error("Error following leader:", error);
    }
  };

  const unfollowLeader = async (leaderId: string) => {
    if (!user) return;

    try {
      await supabase
        .from("followers")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", leaderId);

      setFollowing((prev) => {
        const newSet = new Set(prev);
        newSet.delete(leaderId);
        return newSet;
      });

      // If on my-leaders view, remove from list
      if (viewType === "my-leaders") {
        setLeaders((prev) => prev.filter((l) => l.user_id !== leaderId));
      }
    } catch (error) {
      console.error("Error unfollowing leader:", error);
    }
  };

  return {
    leaders,
    following,
    loading,
    refetch: fetchData,
    followLeader,
    unfollowLeader,
  };
};
