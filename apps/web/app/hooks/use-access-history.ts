"use client";

import { useState, useEffect } from "react";
import { getMonthlyAccessLogs } from "@/lib/firebase/access-logs";
import type { AccessLog } from "@/lib/firebase/access-logs";

export function useAccessHistory(year: number, month: number) {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    getMonthlyAccessLogs(year, month)
      .then((data) => {
        setLogs(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching access history:", err);
        setError("Error al cargar el historial");
        setLoading(false);
      });
  }, [year, month]);

  return { logs, loading, error };
}
