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
  where,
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
 * Check if member has an entry today
 */
export const hasEntryToday = async (
  memberId: string,
  startOfDay: Date,
  endOfDay: Date
): Promise<boolean> => {
  try {
    const logsRef = collection(db, "access_logs");
    const startTimestamp = Timestamp.fromDate(startOfDay);
    const endTimestamp = Timestamp.fromDate(endOfDay);
    
    const q = query(
      logsRef,
      where("dni", "==", memberId),
      where("timestamp", ">=", startTimestamp),
      where("timestamp", "<=", endTimestamp)
    );
    
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking today's entry:", error);
    // On error, return false to allow entry (fail open)
    return false;
  }
};

/**
 * Get access logs for a specific month and year
 */
export const getMonthlyAccessLogs = async (
  year: number,
  month: number
): Promise<AccessLog[]> => {
  try {
    const logsRef = collection(db, "access_logs");
    
    // Calculate start and end of month
    const startOfMonth = new Date(year, month, 1, 0, 0, 0, 0);
    const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);
    
    const startTimestamp = Timestamp.fromDate(startOfMonth);
    const endTimestamp = Timestamp.fromDate(endOfMonth);
    
    const q = query(
      logsRef,
      where("timestamp", ">=", startTimestamp),
      where("timestamp", "<=", endTimestamp),
      orderBy("timestamp", "desc")
    );
    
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
    console.error("Error fetching monthly access logs:", error);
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
