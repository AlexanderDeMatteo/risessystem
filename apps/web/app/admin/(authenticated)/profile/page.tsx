"use client";

import { useState, useEffect, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useProfile } from "@/hooks/use-profile";

export default function ProfilePage() {
  const { user, loading, updateInfo } = useProfile();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    photoURL: "",
    email: "",
  });

  // Update form data when user data loads
  useEffect(() => {
    if (!loading) {
      setFormData({
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
        email: user.email || "",
      });
    }
  }, [user, loading]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Use Promise.race with minimum timeout to prevent flicker
      const minimumDelay = new Promise((resolve) => setTimeout(resolve, 500));
      const updatePromise = updateInfo(formData.displayName, formData.photoURL);

      await Promise.all([updatePromise, minimumDelay]);
      alert("Profile updated successfully!");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      alert(`Failed to update profile: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
            Profile
          </h1>
          <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
            MANAGE YOUR ACCOUNT
          </p>
        </div>
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#ccff00]" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
          Profile
        </h1>
        <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
          MANAGE YOUR ACCOUNT
        </p>
      </div>

      {/* Grid Layout: Form + Preview */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Edit Form */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white uppercase tracking-tight font-mono">
              EDIT PROFILE
            </CardTitle>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              UPDATE YOUR INFORMATION
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="displayName"
                  className="text-zinc-300 text-xs uppercase tracking-wider"
                >
                  Display Name
                </Label>
                <Input
                  id="displayName"
                  type="text"
                  value={formData.displayName}
                  onChange={(e) =>
                    setFormData({ ...formData, displayName: e.target.value })
                  }
                  disabled={saving}
                  className="bg-zinc-950 border-zinc-800 text-white"
                  placeholder="Enter your display name"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="photoURL"
                  className="text-zinc-300 text-xs uppercase tracking-wider"
                >
                  Photo URL
                </Label>
                <Input
                  id="photoURL"
                  type="url"
                  value={formData.photoURL}
                  onChange={(e) =>
                    setFormData({ ...formData, photoURL: e.target.value })
                  }
                  disabled={saving}
                  className="bg-zinc-950 border-zinc-800 text-white"
                  placeholder="https://example.com/photo.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-zinc-300 text-xs uppercase tracking-wider"
                >
                  Email (Read-only)
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="bg-zinc-950/50 border-zinc-800 text-zinc-500 cursor-not-allowed"
                />
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider w-full"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      SAVING...
                    </>
                  ) : (
                    "SAVE CHANGES"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right: Live Preview */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white uppercase tracking-tight font-mono">
              LIVE PREVIEW
            </CardTitle>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
              YOUR PROFILE AS IT APPEARS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-4 py-6">
              {/* Avatar/Photo */}
              {formData.photoURL ? (
                <img
                  src={formData.photoURL}
                  alt={formData.displayName || "Profile"}
                  className="h-24 w-24 rounded-full border-2 border-[#ccff00] object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect fill='%23333' width='96' height='96'/%3E%3C/svg%3E";
                  }}
                />
              ) : (
                <div className="h-24 w-24 rounded-full border-2 border-zinc-800 bg-zinc-800 flex items-center justify-center text-3xl font-bold text-[#ccff00] uppercase">
                  {formData.displayName?.[0] || formData.email?.[0]?.toUpperCase() || "?"}
                </div>
              )}

              {/* Display Name */}
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white font-mono uppercase tracking-tight">
                  {formData.displayName || "No Name Set"}
                </h3>
                <p className="text-zinc-400 text-sm font-mono mt-1">
                  {formData.email || "No Email"}
                </p>
              </div>

              {/* Status Badge */}
              <div className="px-4 py-2 rounded-md bg-green-950/50 text-green-400 border border-green-500/30 text-xs font-mono uppercase tracking-wider">
                ACTIVE
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
