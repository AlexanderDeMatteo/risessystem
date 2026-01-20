"use client";

import { useState, useEffect, useMemo } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  createPayment,
  type Payment,
  type CreatePaymentInput,
} from "@/lib/firebase/payments";

export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  // Escucha en tiempo real
  useEffect(() => {
    const q = query(collection(db, "payments"), orderBy("timestamp", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => {
          const docData = doc.data();
          return {
            id: doc.id,
            memberId: docData.memberId || "",
            memberName: docData.memberName || "",
            planId: docData.planId || "",
            planName: docData.planName || "",
            amount: docData.amount || 0,
            method: docData.method || "cash",
            // Convert Firestore Timestamp to ISO string
            timestamp: docData.timestamp?.toDate?.()?.toISOString() || new Date().toISOString(),
          } as Payment;
        });
        setPayments(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching payments:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Calcular total de hoy
  const todayTotal = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return payments
      .filter((payment) => {
        if (!payment.timestamp) return false;
        const paymentDate = new Date(payment.timestamp);
        if (isNaN(paymentDate.getTime())) return false;
        return paymentDate >= today && paymentDate < tomorrow;
      })
      .reduce((sum, payment) => sum + (payment.amount || 0), 0);
  }, [payments]);

  // Calcular total del mes
  const monthTotal = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);

    return payments
      .filter((payment) => {
        if (!payment.timestamp) return false;
        const paymentDate = new Date(payment.timestamp);
        if (isNaN(paymentDate.getTime())) return false;
        return paymentDate >= startOfMonth;
      })
      .reduce((sum, payment) => sum + (payment.amount || 0), 0);
  }, [payments]);

  const registerPayment = async (
    memberId: string,
    planId: string,
    amount: number,
    method: "cash" | "card" | "transfer",
    memberName: string,
    planName: string
  ) => {
    const input: CreatePaymentInput = {
      memberId,
      memberName,
      planId,
      planName,
      amount,
      method,
    };
    return await createPayment(input);
  };

  return { payments, loading, todayTotal, monthTotal, registerPayment };
}
