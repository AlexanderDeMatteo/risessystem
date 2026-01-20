"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  query,
  orderBy,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";

export interface Payment {
  id: string;
  memberId: string; // DNI reference
  memberName: string; // Denormalized
  planId: string;
  planName: string; // Denormalized
  amount: number;
  method: "cash" | "card" | "transfer";
  timestamp: string;
}

export interface CreatePaymentInput {
  memberId: string;
  memberName: string;
  planId: string;
  planName: string;
  amount: number;
  method: "cash" | "card" | "transfer";
}

/**
 * Create a payment
 */
export const createPayment = async (input: CreatePaymentInput): Promise<string> => {
  try {
    const paymentsRef = collection(db, "payments");
    const newPayment = {
      memberId: input.memberId,
      memberName: input.memberName,
      planId: input.planId,
      planName: input.planName,
      amount: input.amount,
      method: input.method,
      timestamp: Timestamp.now(),
    };

    const docRef = await addDoc(paymentsRef, newPayment);
    return docRef.id;
  } catch (error) {
    console.error("Error creating payment:", error);
    throw error;
  }
};

/**
 * Get all payments
 */
export const getPayments = async (): Promise<Payment[]> => {
  try {
    const paymentsRef = collection(db, "payments");
    const q = query(paymentsRef, orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        memberId: data.memberId || "",
        memberName: data.memberName || "",
        planId: data.planId || "",
        planName: data.planName || "",
        amount: data.amount || 0,
        method: data.method || "cash",
        timestamp: data.timestamp?.toDate?.()?.toISOString() || new Date().toISOString(),
      } as Payment;
    });
  } catch (error) {
    console.error("Error fetching payments:", error);
    throw error;
  }
};

/**
 * Get payments by date range
 */
export const getPaymentsByDateRange = async (
  startDate: Date,
  endDate: Date
): Promise<Payment[]> => {
  try {
    const paymentsRef = collection(db, "payments");
    const startTimestamp = Timestamp.fromDate(startDate);
    const endTimestamp = Timestamp.fromDate(endDate);

    const q = query(
      paymentsRef,
      where("timestamp", ">=", startTimestamp),
      where("timestamp", "<=", endTimestamp),
      orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((docSnapshot) => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        memberId: data.memberId || "",
        memberName: data.memberName || "",
        planId: data.planId || "",
        planName: data.planName || "",
        amount: data.amount || 0,
        method: data.method || "cash",
        timestamp: data.timestamp?.toDate?.()?.toISOString() || new Date().toISOString(),
      } as Payment;
    });
  } catch (error) {
    console.error("Error fetching payments by date range:", error);
    throw error;
  }
};
