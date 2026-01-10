import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import PostCard from "@/components/feed/PostCard";
import { usePosts } from "@/hooks/usePosts";
import { cn } from "@/lib/utils";

const Home = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<"explore" | "following">("explore");
  const { posts, loading, likePost, unlikePost, savePost, unsavePost } = usePosts(activeTab);

  return (
    <AppLayout>
      <div className="px-4 pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Home Feed</h1>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className="text-primary font-semibold">
                {profile?.name?.charAt(0) || "U"}
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab("explore")}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-medium transition-all",
              activeTab === "explore" ? "tab-active" : "tab-inactive"
            )}
          >
            Explore
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-medium transition-all",
              activeTab === "following" ? "tab-active" : "tab-inactive"
            )}
          >
            Following
          </button>
        </div>

        {/* Posts */}
        <div className="space-y-4 pb-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                {activeTab === "following" 
                  ? "Follow religious leaders to see their posts here."
                  : "No posts yet. Check back soon!"}
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={() => likePost(post.id)}
                onUnlike={() => unlikePost(post.id)}
                onSave={() => savePost(post.id)}
                onUnsave={() => unsavePost(post.id)}
              />
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Home;
