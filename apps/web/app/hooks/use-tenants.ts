"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config"; // Asegúrate de importar tu db configurada
import { createTenant, updateTenant, deleteTenant, toggleTenantStatus, type Tenant, type CreateTenantInput, type UpdateTenantInput } from "@/lib/firebase/tenants";

export function useTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  // Escucha en tiempo real (Snapshot)
  useEffect(() => {
    const q = query(collection(db, "tenants"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tenant));
      setTenants(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching tenants:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const add = async (data: CreateTenantInput) => {
    return await createTenant(data);
  };

  const edit = async (id: string, data: UpdateTenantInput) => {
    return await updateTenant(id, data);
  };

  const remove = async (id: string) => {
    if (confirm("Are you sure?")) await deleteTenant(id);
  };

  const toggle = async (id: string, currentStatus: "active" | "suspended") => {
    await toggleTenantStatus(id, currentStatus);
  };

  return { tenants, loading, add, edit, remove, toggle };
}