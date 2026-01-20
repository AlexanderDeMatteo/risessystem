"use client";

import { useState, useEffect } from "react";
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
import { useAuth } from "@/contexts/auth-context";
import { auth } from "@/lib/firebase/config";
import { updateProfile } from "firebase/auth";

export const ProfileForm = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    photoURL: "",
    email: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !auth.currentUser) {
      alert("You must be logged in to update your profile.");
      return;
    }

    setLoading(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: formData.displayName || null,
        photoURL: formData.photoURL || null,
      });
      alert("Profile updated successfully!");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      alert(`Failed to update profile: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white uppercase tracking-tight font-mono">
          PROFILE SETTINGS
        </CardTitle>
        <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
          UPDATE YOUR ACCOUNT INFORMATION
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
              disabled={loading}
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
              disabled={loading}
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
              disabled={loading}
              className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider"
            >
              {loading ? (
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
  );
};
