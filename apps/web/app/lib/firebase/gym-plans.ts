"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";

export interface GymPlan {
  id: string;
  name: string; // e.g. "Mensualidad"
  price: number;
  durationDays: number; // e.g. 30
  createdAt: string;
}

export interface CreateGymPlanInput {
  name: string;
  price: number;
  durationDays: number;
}

export interface UpdateGymPlanInput {
  name?: string;
  price?: number;
  durationDays?: number;
}

/**
 * Get all gym plans
 */
export const getGymPlans = async (): Promise<GymPlan[]> => {
  try {
    const plansRef = collection(db, "gym_plans");
    const q = query(plansRef, orderBy("price", "asc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        name: data.name || "",
        price: data.price || 0,
        durationDays: data.durationDays || 0,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      } as GymPlan;
    });
  } catch (error) {
    console.error("Error fetching gym plans:", error);
    throw error;
  }
};

/**
 * Get a single gym plan by ID
 */
export const getGymPlan = async (planId: string): Promise<GymPlan | null> => {
  try {
    const planRef = doc(db, "gym_plans", planId);
    const planSnap = await getDoc(planRef);

    if (!planSnap.exists()) {
      return null;
    }

    const data = planSnap.data();
    return {
      id: planSnap.id,
      name: data.name || "",
      price: data.price || 0,
      durationDays: data.durationDays || 0,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    } as GymPlan;
  } catch (error) {
    console.error("Error fetching gym plan:", error);
    throw error;
  }
};

/**
 * Create a new gym plan
 */
export const createGymPlan = async (input: CreateGymPlanInput): Promise<string> => {
  try {
    const plansRef = collection(db, "gym_plans");
    const newPlan = {
      name: input.name,
      price: input.price,
      durationDays: input.durationDays,
      createdAt: Timestamp.now(),
    };

    const docRef = await addDoc(plansRef, newPlan);
    return docRef.id;
  } catch (error) {
    console.error("Error creating gym plan:", error);
    throw error;
  }
};

/**
 * Update an existing gym plan
 */
export const updateGymPlan = async (
  planId: string,
  input: UpdateGymPlanInput
): Promise<void> => {
  try {
    const planRef = doc(db, "gym_plans", planId);
    const updateData: Record<string, unknown> = {};

    if (input.name !== undefined) updateData.name = input.name;
    if (input.price !== undefined) updateData.price = input.price;
    if (input.durationDays !== undefined) updateData.durationDays = input.durationDays;

    await updateDoc(planRef, updateData);
  } catch (error) {
    console.error("Error updating gym plan:", error);
    throw error;
  }
};

/**
 * Delete a gym plan
 */
export const deleteGymPlan = async (planId: string): Promise<void> => {
  try {
    const planRef = doc(db, "gym_plans", planId);
    await deleteDoc(planRef);
  } catch (error) {
    console.error("Error deleting gym plan:", error);
    throw error;
  }
};
