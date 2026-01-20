"use client";

import { useState, useEffect } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export interface SystemSettings {
  siteName?: string;
  supportEmail?: string;
  maintenanceMode?: boolean;
}

export function useSettings() {
  const [settings, setSettings] = useState<SystemSettings>({
    siteName: "",
    supportEmail: "",
    maintenanceMode: false,
  });
  const [loading, setLoading] = useState(true);

  // Listen to settings/global document in real-time
  useEffect(() => {
    const settingsRef = doc(db, "settings", "global");
    
    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as SystemSettings;
          setSettings({
            siteName: data.siteName || "",
            supportEmail: data.supportEmail || "",
            maintenanceMode: data.maintenanceMode || false,
          });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching settings:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateSettings = async (newSettings: SystemSettings): Promise<void> => {
    try {
      const settingsRef = doc(db, "settings", "global");
      await setDoc(
        settingsRef,
        {
          ...newSettings,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (error) {
      console.error("Error updating settings:", error);
      throw error;
    }
  };

  return { settings, loading, updateSettings };
}
