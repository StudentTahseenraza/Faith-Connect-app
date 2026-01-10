import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Image, Film, X } from "lucide-react";
import { cn } from "@/lib/utils";

const CreatePost = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isLeader } = useAuth();
  
  const [content, setContent] = useState("");
  const [isReel, setIsReel] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [posting, setPosting] = useState(false);

  const handlePost = async () => {
    if (!content.trim() || !user) return;

    setPosting(true);
    try {
      const { error } = await supabase.from("posts").insert({
        user_id: user.id,
        content: content.trim(),
        is_reel: isReel,
        image_url: imageUrl || null,
        video_url: videoUrl || null,
      });

      if (error) throw error;

      toast({ title: isReel ? "Reel posted!" : "Post created!" });
      navigate("/home");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setPosting(false);
    }
  };

  if (!isLeader) {
    return (
      <div className="mobile-container min-h-screen flex flex-col items-center justify-center px-6">
        <p className="text-muted-foreground text-center">
          Only religious leaders can create posts and reels.
        </p>
        <Button onClick={() => navigate("/home")} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="mobile-container min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 hover:bg-secondary rounded-xl transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-semibold">
          Create {isReel ? "Reel" : "Post"}
        </h1>
        <Button
          onClick={handlePost}
          disabled={!content.trim() || posting}
          size="sm"
          className="rounded-xl"
        >
          {posting ? "Posting..." : "Post"}
        </Button>
      </div>

      {/* Type Toggle */}
      <div className="flex gap-2 p-4">
        <button
          onClick={() => setIsReel(false)}
          className={cn(
            "flex-1 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2",
            !isReel ? "tab-active" : "tab-inactive"
          )}
        >
          <Image className="w-5 h-5" />
          Post
        </button>
        <button
          onClick={() => setIsReel(true)}
          className={cn(
            "flex-1 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2",
            isReel ? "tab-active" : "tab-inactive"
          )}
        >
          <Film className="w-5 h-5" />
          Reel
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 space-y-4">
        <Textarea
          placeholder={isReel ? "What's your message?" : "Share your thoughts, wisdom, or inspiration..."}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-32 rounded-xl resize-none text-lg"
        />

        {/* Media URL inputs */}
        {!isReel && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <input
                  type="url"
                  placeholder="Image URL (optional)"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-secondary border-0 text-sm"
                />
              </div>
              {imageUrl && (
                <button
                  onClick={() => setImageUrl("")}
                  className="p-2 hover:bg-secondary rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {imageUrl && (
              <div className="rounded-xl overflow-hidden bg-secondary">
                <img src={imageUrl} alt="Preview" className="w-full h-auto" />
              </div>
            )}
          </div>
        )}

        {isReel && (
          <div className="space-y-3">
            <input
              type="url"
              placeholder="Video URL"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-secondary border-0 text-sm"
            />
            
            {videoUrl && (
              <div className="rounded-xl overflow-hidden bg-secondary aspect-video">
                <video src={videoUrl} controls className="w-full h-full" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="p-4 bg-secondary/50">
        <p className="text-sm text-muted-foreground">
          💡 {isReel 
            ? "Reels are short vertical videos that appear in the Reels tab." 
            : "Posts appear on your profile and followers' home feed."}
        </p>
      </div>
    </div>
  );
};

export default CreatePost;
