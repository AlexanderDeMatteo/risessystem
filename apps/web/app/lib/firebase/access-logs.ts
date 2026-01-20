"use client";

import {
  collection,
  doc,
  getDocs,
  addDoc,
  query,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";

export interface AccessLog {
  id: string;
  dni: string;
  memberName: string; // Denormalized for quick display
  timestamp: string;
  status: "success" | "error";
  errorMessage?: string; // If member not found/inactive
}

export interface CreateAccessLogInput {
  dni: string;
  memberName: string;
  status: "success" | "error";
  errorMessage?: string;
}

/**
 * Create an access log entry
 */
export const createAccessLog = async (
  input: CreateAccessLogInput
): Promise<string> => {
  try {
    const logsRef = collection(db, "access_logs");
    const newLog = {
      dni: input.dni,
      memberName: input.memberName,
      status: input.status,
      errorMessage: input.errorMessage || "",
      timestamp: Timestamp.now(),
    };

    const docRef = await addDoc(logsRef, newLog);
    return docRef.id;
  } catch (error) {
    console.error("Error creating access log:", error);
    throw error;
  }
};

/**
 * Get recent access logs
 */
export const getRecentAccessLogs = async (
  logLimit: number = 30
): Promise<AccessLog[]> => {
  try {
    const logsRef = collection(db, "access_logs");
    const q = query(logsRef, orderBy("timestamp", "desc"), limit(logLimit));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        dni: data.dni || "",
        memberName: data.memberName || "",
        timestamp: data.timestamp?.toDate?.()?.toISOString() || new Date().toISOString(),
        status: data.status || "error",
        errorMessage: data.errorMessage || "",
      } as AccessLog;
    });
  } catch (error) {
    console.error("Error fetching access logs:", error);
    throw error;
  }
};
