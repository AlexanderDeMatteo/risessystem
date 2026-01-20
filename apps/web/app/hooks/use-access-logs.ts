"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import type { AccessLog } from "@/lib/firebase/access-logs";

export function useAccessLogs(logLimit: number = 30) {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Escucha en tiempo real para logs recientes
  useEffect(() => {
    const q = query(
      collection(db, "access_logs"),
      orderBy("timestamp", "desc"),
      limit(logLimit)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as AccessLog));
        setLogs(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching access logs:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [logLimit]);

  return { logs, loading };
}
