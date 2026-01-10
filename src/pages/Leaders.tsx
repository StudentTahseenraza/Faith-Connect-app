import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import LeaderCard from "@/components/leaders/LeaderCard";
import { useLeaders } from "@/hooks/useLeaders";
import { cn } from "@/lib/utils";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";

const Leaders = () => {
  const [activeTab, setActiveTab] = useState<"my-leaders" | "explore">("my-leaders");
  const [searchQuery, setSearchQuery] = useState("");
  const { leaders, following, loading, followLeader, unfollowLeader } = useLeaders(activeTab);

  const filteredLeaders = leaders.filter((leader) =>
    leader.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    leader.faith?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="px-4 pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Religious Leaders</h1>
          <button className="p-2 hover:bg-secondary rounded-xl transition-colors">
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab("my-leaders")}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-medium transition-all",
              activeTab === "my-leaders" ? "tab-active" : "tab-inactive"
            )}
          >
            My Leaders
          </button>
          <button
            onClick={() => setActiveTab("explore")}
            className={cn(
              "flex-1 py-3 px-4 rounded-xl font-medium transition-all",
              activeTab === "explore" ? "tab-active" : "tab-inactive"
            )}
          >
            Explore
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search Leader"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 rounded-xl"
          />
        </div>

        {/* Leaders Grid */}
        <div className="space-y-4 pb-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredLeaders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                {activeTab === "my-leaders"
                  ? "You haven't followed any leaders yet."
                  : "No leaders found."}
              </p>
            </div>
          ) : (
            filteredLeaders.map((leader) => (
              <LeaderCard
                key={leader.id}
                leader={leader}
                isFollowing={following.has(leader.user_id)}
                onFollow={() => followLeader(leader.user_id)}
                onUnfollow={() => unfollowLeader(leader.user_id)}
              />
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Leaders;
