"use client";

import { useState, useEffect, useMemo } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import type { Member } from "@/lib/firebase/members";
import type { Payment } from "@/lib/firebase/payments";
import type { AccessLog } from "@/lib/firebase/access-logs";

export interface GymStats {
  activeMembers: number;
  monthlyRevenue: number;
  todayAttendance: number;
  expiringSoon: number;
}

export function useGymStats() {
  const [members, setMembers] = useState<Member[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(true);

  // Listen to members collection
  useEffect(() => {
    const membersQuery = query(collection(db, "members"), orderBy("createdAt", "desc"));
    const unsubscribeMembers = onSnapshot(
      membersQuery,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as Member));
        setMembers(data);
        setMembersLoading(false);
      },
      (error) => {
        console.error("Error fetching members for stats:", error);
        setMembersLoading(false);
      }
    );

    return () => unsubscribeMembers();
  }, []);

  // Listen to payments collection
  useEffect(() => {
    const paymentsQuery = query(collection(db, "payments"), orderBy("timestamp", "desc"));
    const unsubscribePayments = onSnapshot(
      paymentsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as Payment));
        setPayments(data);
        setPaymentsLoading(false);
      },
      (error) => {
        console.error("Error fetching payments for stats:", error);
        setPaymentsLoading(false);
      }
    );

    return () => unsubscribePayments();
  }, []);

  // Listen to access_logs collection
  useEffect(() => {
    const logsQuery = query(collection(db, "access_logs"), orderBy("timestamp", "desc"));
    const unsubscribeLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as AccessLog));
        setAccessLogs(data);
        setLogsLoading(false);
      },
      (error) => {
        console.error("Error fetching access logs for stats:", error);
        setLogsLoading(false);
      }
    );

    return () => unsubscribeLogs();
  }, []);

  // Calculate stats
  const stats = useMemo<GymStats>(() => {
    // Active Members: Count documents in members where status === 'active'
    const activeMembers = members.filter((m) => m.status === "active").length;

    // Monthly Revenue: Sum amount from payments where date is in the current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyRevenue = payments
      .filter((payment) => {
        const paymentDate = new Date(payment.timestamp);
        return paymentDate >= startOfMonth;
      })
      .reduce((sum, payment) => sum + payment.amount, 0);

    // Today's Attendance: Count access_logs where timestamp is today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = accessLogs.filter((log) => {
      const logDate = new Date(log.timestamp);
      return logDate >= today && logDate < tomorrow && log.status === "success";
    }).length;

    // Expiring Soon: Mock as 0 since expirationDate field doesn't exist yet
    const expiringSoon = 0;

    return {
      activeMembers,
      monthlyRevenue,
      todayAttendance,
      expiringSoon,
    };
  }, [members, payments, accessLogs]);

  const loading = membersLoading || paymentsLoading || logsLoading;

  return { stats, loading };
}
