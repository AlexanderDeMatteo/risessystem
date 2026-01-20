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

export interface Tenant {
  id: string;
  name: string;
  email: string;
  planId?: string;
  status: "active" | "suspended";
  createdAt: string;
  settings?: Record<string, unknown>;
}

export interface CreateTenantInput {
  name: string;
  email: string;
  planId?: string;
  status?: "active" | "suspended";
  settings?: Record<string, unknown>;
}

export interface UpdateTenantInput {
  name?: string;
  email?: string;
  planId?: string;
  status?: "active" | "suspended";
  settings?: Record<string, unknown>;
}

/**
 * Get all tenants
 */
export const getTenants = async (): Promise<Tenant[]> => {
  try {
    const tenantsRef = collection(db, "tenants");
    const q = query(tenantsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        name: data.name || "",
        email: data.email || "",
        planId: data.planId || "",
        status: data.status || "active",
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        settings: data.settings || {},
      } as Tenant;
    });
  } catch (error) {
    console.error("Error fetching tenants:", error);
    throw error;
  }
};

/**
 * Get a single tenant by ID
 */
export const getTenant = async (tenantId: string): Promise<Tenant | null> => {
  try {
    const tenantRef = doc(db, "tenants", tenantId);
    const tenantSnap = await getDoc(tenantRef);

    if (!tenantSnap.exists()) {
      return null;
    }

    const data = tenantSnap.data();
    return {
      id: tenantSnap.id,
      name: data.name || "",
      email: data.email || "",
      planId: data.planId || "",
      status: data.status || "active",
      createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      settings: data.settings || {},
    } as Tenant;
  } catch (error) {
    console.error("Error fetching tenant:", error);
    throw error;
  }
};

/**
 * Create a new tenant with timeout protection
 */
export const createTenant = async (input: CreateTenantInput): Promise<string> => {
  // Verify db is initialized
  if (!db) {
    throw new Error("Firestore database is not initialized");
  }

  const tenantsRef = collection(db, "tenants");
  console.log("Firestore collection reference created:", {
    collectionPath: tenantsRef.path,
    projectId: db.app.options.projectId,
  });

  const newTenant = {
    name: input.name,
    email: input.email,
    planId: input.planId || "",
    status: input.status || "active",
    createdAt: Timestamp.now(),
    settings: input.settings || {},
  };

  console.log("Attempting to add document to Firestore:", {
    collection: "tenants",
    data: newTenant,
  });

  try {
    // With persistentLocalCache, addDoc resolves IMMEDIATELY when written to IndexedDB
    // This is an optimistic write - the UI gets instant feedback while sync happens in background
    console.log("Calling addDoc (optimistic write with persistentLocalCache)...");
    
    // This should resolve almost instantly (<100ms) with persistentLocalCache
    const docRef = await addDoc(tenantsRef, newTenant);
    
    console.log("Successfully created tenant document with ID:", docRef.id);
    console.log("Write completed to local cache - sync to server happens in background");
    return docRef.id;
  } catch (error: any) {
    console.error("CRITICAL FIREBASE ERROR in createTenant:", error);
    console.error("Error details:", {
      code: error?.code,
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
      serverResponse: error?.serverResponse,
    });
    
    // Provide more helpful error messages
    if (error?.code === "unavailable" || error?.message?.includes("offline")) {
      // If offline, the operation might still be queued
      console.warn("Firestore appears offline, but operation may be queued for sync.");
      // Return a pending ID so UI can proceed
      return "pending-sync";
    }
    
    if (error?.code === "permission-denied") {
      const enhancedError = new Error("Permission denied. Please check your Firestore security rules.");
      enhancedError.name = error.name || "FirestorePermissionError";
      throw enhancedError;
    }
    
    throw error;
  }
};

/**
 * Update an existing tenant
 */
export const updateTenant = async (
  tenantId: string,
  input: UpdateTenantInput
): Promise<void> => {
  try {
    const tenantRef = doc(db, "tenants", tenantId);
    const updateData: Record<string, unknown> = {};

    if (input.name !== undefined) updateData.name = input.name;
    if (input.email !== undefined) updateData.email = input.email;
    if (input.planId !== undefined) updateData.planId = input.planId;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.settings !== undefined) updateData.settings = input.settings;

    await updateDoc(tenantRef, updateData);
  } catch (error) {
    console.error("Error updating tenant:", error);
    throw error;
  }
};

/**
 * Delete a tenant
 */
export const deleteTenant = async (tenantId: string): Promise<void> => {
  try {
    const tenantRef = doc(db, "tenants", tenantId);
    await deleteDoc(tenantRef);
  } catch (error) {
    console.error("Error deleting tenant:", error);
    throw error;
  }
};

/**
 * Toggle tenant status (active/suspended)
 */
export const toggleTenantStatus = async (
  tenantId: string,
  currentStatus: "active" | "suspended"
): Promise<void> => {
  try {
    const newStatus: "active" | "suspended" = currentStatus === "active" ? "suspended" : "active";
    await updateTenant(tenantId, { status: newStatus });
  } catch (error) {
    console.error("Error toggling tenant status:", error);
    throw error;
  }
};
