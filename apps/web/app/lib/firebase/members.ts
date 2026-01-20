"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
  where,
} from "firebase/firestore";
import { db } from "./config";

export interface Member {
  id: string; // DNI used as document ID
  dni: string;
  fullName: string;
  email: string;
  phone: string;
  status: "active" | "inactive";
  photoUrl?: string;
  createdAt: string;
  planId?: string;
  planName?: string;
  startDate?: string;
  expirationDate?: string;
}

export interface CreateMemberInput {
  dni: string;
  fullName: string;
  email: string;
  phone: string;
  status?: "active" | "inactive";
  photoUrl?: string;
  planId?: string;
  planName?: string;
  startDate?: string;
  expirationDate?: string;
}

export interface UpdateMemberInput {
  dni?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  status?: "active" | "inactive";
  photoUrl?: string;
  planId?: string;
  planName?: string;
  startDate?: string;
  expirationDate?: string;
}

/**
 * Get all members
 */
export const getMembers = async (): Promise<Member[]> => {
  try {
    const membersRef = collection(db, "members");
    const q = query(membersRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        dni: data.dni || "",
        fullName: data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        status: data.status || "active",
        photoUrl: data.photoUrl || "",
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        planId: data.planId || undefined,
        planName: data.planName || undefined,
        startDate: data.startDate || undefined,
        expirationDate: data.expirationDate || undefined,
      } as Member;
    });
  } catch (error) {
    console.error("Error fetching members:", error);
    throw error;
  }
};

/**
 * Get a single member by DNI
 */
export const getMember = async (dni: string): Promise<Member | null> => {
  try {
    const memberRef = doc(db, "members", dni);
    const memberSnap = await getDoc(memberRef);

    if (!memberSnap.exists()) {
      return null;
    }

    const data = memberSnap.data();
    return {
      id: memberSnap.id,
      dni: data.dni || "",
      fullName: data.fullName || "",
      email: data.email || "",
      phone: data.phone || "",
      status: data.status || "active",
      photoUrl: data.photoUrl || "",
      createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      planId: data.planId || undefined,
      planName: data.planName || undefined,
      startDate: data.startDate || undefined,
      expirationDate: data.expirationDate || undefined,
    } as Member;
  } catch (error) {
    console.error("Error fetching member:", error);
    throw error;
  }
};

/**
 * Find member by DNI using query (for access control)
 */
export const findMemberByDni = async (dni: string): Promise<Member | null> => {
  try {
    const membersRef = collection(db, "members");
    const q = query(membersRef, where("dni", "==", dni), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const docSnapshot = querySnapshot.docs[0];
    const data = docSnapshot.data();
    return {
      id: docSnapshot.id,
      dni: data.dni || "",
      fullName: data.fullName || "",
      email: data.email || "",
      phone: data.phone || "",
      status: data.status || "active",
      photoUrl: data.photoUrl || "",
      createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
      planId: data.planId || undefined,
      planName: data.planName || undefined,
      startDate: data.startDate || undefined,
      expirationDate: data.expirationDate || undefined,
    } as Member;
  } catch (error) {
    console.error("Error finding member by DNI:", error);
    throw error;
  }
};

/**
 * Create a new member (uses DNI as document ID)
 */
export const createMember = async (input: CreateMemberInput): Promise<string> => {
  if (!db) {
    throw new Error("Firestore database is not initialized");
  }

  const memberRef = doc(db, "members", input.dni);

  const newMember: Record<string, unknown> = {
    dni: input.dni,
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    status: input.status || "active",
    photoUrl: input.photoUrl || "",
    createdAt: Timestamp.now(),
  };

  // Add plan fields if they exist (check for truthy values)
  if (input.planId && input.planId.trim()) newMember.planId = input.planId;
  if (input.planName && input.planName.trim()) newMember.planName = input.planName;
  if (input.startDate && input.startDate.trim()) newMember.startDate = input.startDate;
  if (input.expirationDate && input.expirationDate.trim()) newMember.expirationDate = input.expirationDate;

  try {
    await setDoc(memberRef, newMember);
    return input.dni;
  } catch (error: any) {
    console.error("Error creating member:", error);
    throw error;
  }
};

/**
 * Update an existing member
 */
export const updateMember = async (
  dni: string,
  input: UpdateMemberInput
): Promise<void> => {
  try {
    const memberRef = doc(db, "members", dni);
    const updateData: Record<string, unknown> = {};

    if (input.dni !== undefined) updateData.dni = input.dni;
    if (input.fullName !== undefined) updateData.fullName = input.fullName;
    if (input.email !== undefined) updateData.email = input.email;
    if (input.phone !== undefined) updateData.phone = input.phone;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.photoUrl !== undefined) updateData.photoUrl = input.photoUrl;
    // Plan fields: save as null if empty string, otherwise save the value
    if (input.planId !== undefined) updateData.planId = input.planId && input.planId.trim() ? input.planId : null;
    if (input.planName !== undefined) updateData.planName = input.planName && input.planName.trim() ? input.planName : null;
    if (input.startDate !== undefined) updateData.startDate = input.startDate && input.startDate.trim() ? input.startDate : null;
    if (input.expirationDate !== undefined) updateData.expirationDate = input.expirationDate && input.expirationDate.trim() ? input.expirationDate : null;

    await updateDoc(memberRef, updateData);
  } catch (error) {
    console.error("Error updating member:", error);
    throw error;
  }
};

/**
 * Delete a member
 */
export const deleteMember = async (dni: string): Promise<void> => {
  try {
    const memberRef = doc(db, "members", dni);
    await deleteDoc(memberRef);
  } catch (error) {
    console.error("Error deleting member:", error);
    throw error;
  }
};

/**
 * Toggle member status (active/inactive)
 */
export const toggleMemberStatus = async (
  dni: string,
  currentStatus: "active" | "inactive"
): Promise<void> => {
  try {
    const newStatus: "active" | "inactive" = currentStatus === "active" ? "inactive" : "active";
    await updateMember(dni, { status: newStatus });
  } catch (error) {
    console.error("Error toggling member status:", error);
    throw error;
  }
};
