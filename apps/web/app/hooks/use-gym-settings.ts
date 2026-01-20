"use client";

import { useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  getGymSettings,
  updateGymSettings,
  type GymSettings,
  type UpdateGymSettingsInput,
} from "@/lib/firebase/gym-settings";

export function useGymSettings() {
  const [settings, setSettings] = useState<GymSettings>({
    gymName: "",
    address: "",
    phone: "",
    logoUrl: "",
  });
  const [loading, setLoading] = useState(true);

  // Listen to settings/gym_config document in real-time
  useEffect(() => {
    const settingsRef = doc(db, "settings", "gym_config");

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setSettings({
            gymName: data.gymName || "",
            address: data.address || "",
            phone: data.phone || "",
            logoUrl: data.logoUrl || "",
          });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching gym settings:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateSettings = async (newSettings: UpdateGymSettingsInput): Promise<void> => {
    try {
      await updateGymSettings(newSettings);
    } catch (error) {
      console.error("Error updating gym settings:", error);
      throw error;
    }
  };

  return { settings, loading, updateSettings };
}
