"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  createMember,
  updateMember,
  deleteMember,
  toggleMemberStatus,
  type Member,
  type CreateMemberInput,
  type UpdateMemberInput,
} from "@/lib/firebase/members";

export function useMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  // Escucha en tiempo real (Snapshot)
  useEffect(() => {
    const q = query(collection(db, "members"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => {
          const docData = doc.data();
          return {
            id: doc.id,
            dni: docData.dni || "",
            fullName: docData.fullName || "",
            email: docData.email || "",
            phone: docData.phone || "",
            status: docData.status || "active",
            photoUrl: docData.photoUrl || "",
            createdAt: docData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            planId: docData.planId || undefined,
            planName: docData.planName || undefined,
            startDate: docData.startDate || undefined,
            expirationDate: docData.expirationDate || undefined,
          } as Member;
        });
        setMembers(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching members:", error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const add = async (data: CreateMemberInput) => {
    return await createMember(data);
  };

  const edit = async (dni: string, data: UpdateMemberInput) => {
    return await updateMember(dni, data);
  };

  const remove = async (dni: string) => {
    if (confirm("¿Estás seguro de eliminar este miembro?")) {
      await deleteMember(dni);
    }
  };

  const toggle = async (dni: string, currentStatus: "active" | "inactive") => {
    await toggleMemberStatus(dni, currentStatus);
  };

  return { members, loading, add, edit, remove, toggle };
}
