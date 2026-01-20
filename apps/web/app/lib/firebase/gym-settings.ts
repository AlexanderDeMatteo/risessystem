"use client";

import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "./config";

export interface GymSettings {
  gymName: string;
  address: string;
  phone: string;
  logoUrl?: string;
}

export interface UpdateGymSettingsInput {
  gymName?: string;
  address?: string;
  phone?: string;
  logoUrl?: string;
}

/**
 * Get gym settings
 */
export const getGymSettings = async (): Promise<GymSettings | null> => {
  try {
    const settingsRef = doc(db, "settings", "gym_config");
    const settingsSnap = await getDoc(settingsRef);

    if (!settingsSnap.exists()) {
      return null;
    }

    const data = settingsSnap.data();
    return {
      gymName: data.gymName || "",
      address: data.address || "",
      phone: data.phone || "",
      logoUrl: data.logoUrl || "",
    } as GymSettings;
  } catch (error) {
    console.error("Error fetching gym settings:", error);
    throw error;
  }
};

/**
 * Update gym settings (merge)
 */
export const updateGymSettings = async (
  input: UpdateGymSettingsInput
): Promise<void> => {
  try {
    const settingsRef = doc(db, "settings", "gym_config");
    const updateData: Record<string, unknown> = {
      updatedAt: Timestamp.now(),
    };

    if (input.gymName !== undefined) updateData.gymName = input.gymName;
    if (input.address !== undefined) updateData.address = input.address;
    if (input.phone !== undefined) updateData.phone = input.phone;
    if (input.logoUrl !== undefined) updateData.logoUrl = input.logoUrl;

    await setDoc(settingsRef, updateData, { merge: true });
  } catch (error) {
    console.error("Error updating gym settings:", error);
    throw error;
  }
};
