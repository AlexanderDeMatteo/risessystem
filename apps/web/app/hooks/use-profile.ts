"use client";

import { useState, useEffect } from "react";
import { updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { useAuth } from "@/contexts/auth-context";
import { onAuthStateChanged } from "firebase/auth";

export interface ProfileData {
  displayName: string;
  photoURL: string;
  email: string;
}

export function useProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<ProfileData>({
    displayName: "",
    photoURL: "",
    email: "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
        email: user.email || "",
      });
      setLoading(false);
    }
  }, [user]);

  // Listen for auth state changes to refresh user data after updates
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      if (authUser) {
        setProfileData({
          displayName: authUser.displayName || "",
          photoURL: authUser.photoURL || "",
          email: authUser.email || "",
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const updateInfo = async (name: string, photoURL: string): Promise<void> => {
    if (!auth.currentUser) {
      throw new Error("No authenticated user found");
    }

    try {
      await updateProfile(auth.currentUser, {
        displayName: name || null,
        photoURL: photoURL || null,
      });
      // Auth state change listener will automatically update the profile data
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };

  return {
    user: profileData,
    loading,
    updateInfo,
  };
}
