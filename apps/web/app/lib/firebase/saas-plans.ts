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

export interface SaasPlan {
  id: string;
  name: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  features: string[];
  isActive: boolean;
}

export interface CreateSaasPlanInput {
  name: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  features: string[];
  isActive?: boolean;
}

export interface UpdateSaasPlanInput {
  name?: string;
  price?: number;
  billingCycle?: "monthly" | "yearly";
  features?: string[];
  isActive?: boolean;
}

/**
 * Get all SaaS plans
 */
export const getSaasPlans = async (): Promise<SaasPlan[]> => {
  try {
    const plansRef = collection(db, "saas-plans");
    const q = query(plansRef, orderBy("price", "asc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        name: data.name || "",
        price: data.price || 0,
        billingCycle: data.billingCycle || "monthly",
        features: data.features || [],
        isActive: data.isActive !== undefined ? data.isActive : true,
      } as SaasPlan;
    });
  } catch (error) {
    console.error("Error fetching SaaS plans:", error);
    throw error;
  }
};

/**
 * Get a single SaaS plan by ID
 */
export const getSaasPlan = async (planId: string): Promise<SaasPlan | null> => {
  try {
    const planRef = doc(db, "saas-plans", planId);
    const planSnap = await getDoc(planRef);

    if (!planSnap.exists()) {
      return null;
    }

    const data = planSnap.data();
    return {
      id: planSnap.id,
      name: data.name || "",
      price: data.price || 0,
      billingCycle: data.billingCycle || "monthly",
      features: data.features || [],
      isActive: data.isActive !== undefined ? data.isActive : true,
    } as SaasPlan;
  } catch (error) {
    console.error("Error fetching SaaS plan:", error);
    throw error;
  }
};

/**
 * Create a new SaaS plan
 */
export const createSaasPlan = async (input: CreateSaasPlanInput): Promise<string> => {
  try {
    const plansRef = collection(db, "saas-plans");
    const newPlan = {
      name: input.name,
      price: input.price,
      billingCycle: input.billingCycle,
      features: input.features || [],
      isActive: input.isActive !== undefined ? input.isActive : true,
    };

    const docRef = await addDoc(plansRef, newPlan);
    return docRef.id;
  } catch (error) {
    console.error("Error creating SaaS plan:", error);
    throw error;
  }
};

/**
 * Update an existing SaaS plan
 */
export const updateSaasPlan = async (
  planId: string,
  input: UpdateSaasPlanInput
): Promise<void> => {
  try {
    const planRef = doc(db, "saas-plans", planId);
    const updateData: Record<string, unknown> = {};

    if (input.name !== undefined) updateData.name = input.name;
    if (input.price !== undefined) updateData.price = input.price;
    if (input.billingCycle !== undefined) updateData.billingCycle = input.billingCycle;
    if (input.features !== undefined) updateData.features = input.features;
    if (input.isActive !== undefined) updateData.isActive = input.isActive;

    await updateDoc(planRef, updateData);
  } catch (error) {
    console.error("Error updating SaaS plan:", error);
    throw error;
  }
};

/**
 * Delete a SaaS plan
 */
export const deleteSaasPlan = async (planId: string): Promise<void> => {
  try {
    const planRef = doc(db, "saas-plans", planId);
    await deleteDoc(planRef);
  } catch (error) {
    console.error("Error deleting SaaS plan:", error);
    throw error;
  }
};

/**
 * Toggle SaaS plan active status
 */
export const toggleSaasPlanStatus = async (
  planId: string,
  currentStatus: boolean
): Promise<void> => {
  try {
    await updateSaasPlan(planId, { isActive: !currentStatus });
  } catch (error) {
    console.error("Error toggling SaaS plan status:", error);
    throw error;
  }
};
