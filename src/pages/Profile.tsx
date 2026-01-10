import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Settings, LogOut, Camera, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";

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

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { profile, signOut, updateProfile, isLeader } = useAuth();
  
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(profile?.name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [faith, setFaith] = useState(profile?.faith || "");

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await updateProfile({
        name,
        bio,
        faith: faith as any,
      });

      if (error) throw error;

      toast({ title: "Profile updated successfully!" });
      setEditing(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <AppLayout>
      <div className="px-4 pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Profile</h1>
          <button 
            onClick={() => setEditing(!editing)}
            className="p-2 hover:bg-secondary rounded-xl transition-colors"
          >
            {editing ? <Settings className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
          </button>
        </div>

        {/* Profile Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <div className="w-28 h-28 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary font-bold text-4xl">
                  {profile?.name?.charAt(0) || "?"}
                </span>
              )}
            </div>
            {editing && (
              <button className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                <Camera className="w-5 h-5" />
              </button>
            )}
          </div>

          {!editing && (
            <>
              <h2 className="text-xl font-bold mb-1">{profile?.name || "Your Name"}</h2>
              <div className="flex items-center gap-2 mb-2">
                <span className={cn("faith-badge", getFaithBadgeClass(profile?.faith))}>
                  {profile?.faith || "No faith selected"}
                </span>
                <span className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium",
                  isLeader ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"
                )}>
                  {isLeader ? "Religious Leader" : "Worshiper"}
                </span>
              </div>
              {profile?.bio && (
                <p className="text-muted-foreground text-center max-w-xs">{profile.bio}</p>
              )}
            </>
          )}
        </div>

        {/* Edit Form */}
        {editing ? (
          <div className="space-y-5 pb-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="faith">Faith Tradition</Label>
              <Select value={faith} onValueChange={setFaith}>
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue placeholder="Select your faith" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="christianity">Christianity</SelectItem>
                  <SelectItem value="islam">Islam</SelectItem>
                  <SelectItem value="judaism">Judaism</SelectItem>
                  <SelectItem value="hinduism">Hinduism</SelectItem>
                  <SelectItem value="buddhism">Buddhism</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                className="min-h-24 rounded-xl resize-none"
              />
            </div>

            <Button
              onClick={handleSave}
              disabled={saving}
              className="w-full h-12 rounded-xl"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        ) : (
          <div className="space-y-3 pb-4">
            {/* Stats for Leaders */}
            {isLeader && (
              <div className="card-elevated p-4 mb-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-primary">0</p>
                    <p className="text-sm text-muted-foreground">Posts</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">0</p>
                    <p className="text-sm text-muted-foreground">Followers</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">0</p>
                    <p className="text-sm text-muted-foreground">Reels</p>
                  </div>
                </div>
              </div>
            )}

            {/* Create Content for Leaders */}
            {isLeader && (
              <Button
                onClick={() => navigate("/create")}
                className="w-full h-12 rounded-xl mb-4"
              >
                Create New Post
              </Button>
            )}

            {/* Settings Options */}
            <button className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-secondary transition-colors">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span>Settings</span>
            </button>

            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-secondary transition-colors text-destructive"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Profile;
