"use client";

import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  createGymPlan,
  updateGymPlan,
  deleteGymPlan,
  type GymPlan,
  type CreateGymPlanInput,
  type UpdateGymPlanInput,
} from "@/lib/firebase/gym-plans";

export function useGymPlans() {
  const [plans, setPlans] = useState<GymPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Escucha en tiempo real
  useEffect(() => {
    const q = query(collection(db, "gym_plans"), orderBy("price", "asc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as GymPlan));
        setPlans(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching gym plans:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const add = async (data: CreateGymPlanInput) => {
    return await createGymPlan(data);
  };

  const edit = async (id: string, data: UpdateGymPlanInput) => {
    return await updateGymPlan(id, data);
  };

  const remove = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este plan?")) {
      await deleteGymPlan(id);
    }
  };

  return { plans, loading, add, edit, remove };
}
