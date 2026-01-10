import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Tables } from "@/integrations/supabase/types";

type Post = Tables<"posts"> & {
  profiles?: Tables<"profiles"> | null;
  isLiked?: boolean;
  isSaved?: boolean;
};

export const usePosts = (feedType: "explore" | "following" = "explore") => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, [feedType, user]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      let userIds: string[] = [];

      if (feedType === "following" && user) {
        const { data: following } = await supabase
          .from("followers")
          .select("following_id")
          .eq("follower_id", user.id);

        userIds = following?.map((f) => f.following_id) || [];
        
        if (userIds.length === 0) {
          setPosts([]);
          setLoading(false);
          return;
        }
      }

      let query = supabase
        .from("posts")
        .select("*")
        .eq("is_reel", false)
        .order("created_at", { ascending: false });

      if (feedType === "following" && userIds.length > 0) {
        query = query.in("user_id", userIds);
      }

      const { data: postsData, error } = await query;
      if (error) throw error;

      if (!postsData || postsData.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }

      // Fetch profiles for post authors
      const authorIds = [...new Set(postsData.map((p) => p.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .in("user_id", authorIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p]));

      // Check likes/saves for current user
      let likedPostIds = new Set<string>();
      let savedPostIds = new Set<string>();

      if (user) {
        const postIds = postsData.map((p) => p.id);
        const [{ data: likes }, { data: saved }] = await Promise.all([
          supabase.from("likes").select("post_id").eq("user_id", user.id).in("post_id", postIds),
          supabase.from("saved_posts").select("post_id").eq("user_id", user.id).in("post_id", postIds),
        ]);
        likedPostIds = new Set(likes?.map((l) => l.post_id));
        savedPostIds = new Set(saved?.map((s) => s.post_id));
      }

      setPosts(
        postsData.map((post) => ({
          ...post,
          profiles: profileMap.get(post.user_id) || null,
          isLiked: likedPostIds.has(post.id),
          isSaved: savedPostIds.has(post.id),
        }))
      );
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const likePost = async (postId: string) => {
    if (!user) return;
    await supabase.from("likes").insert({ user_id: user.id, post_id: postId });
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, isLiked: true, likes_count: post.likes_count + 1 } : post
      )
    );
  };

  const unlikePost = async (postId: string) => {
    if (!user) return;
    await supabase.from("likes").delete().eq("user_id", user.id).eq("post_id", postId);
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, isLiked: false, likes_count: Math.max(0, post.likes_count - 1) } : post
      )
    );
  };

  const savePost = async (postId: string) => {
    if (!user) return;
    await supabase.from("saved_posts").insert({ user_id: user.id, post_id: postId });
    setPosts((prev) => prev.map((post) => (post.id === postId ? { ...post, isSaved: true } : post)));
  };

  const unsavePost = async (postId: string) => {
    if (!user) return;
    await supabase.from("saved_posts").delete().eq("user_id", user.id).eq("post_id", postId);
    setPosts((prev) => prev.map((post) => (post.id === postId ? { ...post, isSaved: false } : post)));
  };

  return { posts, loading, refetch: fetchPosts, likePost, unlikePost, savePost, unsavePost };
};
