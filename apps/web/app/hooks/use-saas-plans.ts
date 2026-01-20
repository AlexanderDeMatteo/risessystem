import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { 
  createSaasPlan, 
  updateSaasPlan, 
  deleteSaasPlan, 
  toggleSaasPlanStatus, 
  type SaasPlan, 
  type CreateSaasPlanInput, 
  type UpdateSaasPlanInput 
} from "@/lib/firebase/saas-plans";

export function useSaasPlans() {
  const [plans, setPlans] = useState<SaasPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Escucha en tiempo real
  useEffect(() => {
    // Ordenamos por precio para que salgan del más barato al más caro
    const q = query(collection(db, "saas-plans"), orderBy("price", "asc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as SaasPlan));
      setPlans(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching plans:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const add = async (data: CreateSaasPlanInput) => {
    return await createSaasPlan(data);
  };

  const edit = async (id: string, data: UpdateSaasPlanInput) => {
    return await updateSaasPlan(id, data);
  };

  const remove = async (id: string) => {
    if (confirm("Are you sure you want to delete this plan?")) {
      await deleteSaasPlan(id);
    }
  };

  const toggle = async (id: string, currentStatus: boolean) => {
    await toggleSaasPlanStatus(id, currentStatus);
  };

  return { plans, loading, add, edit, remove, toggle };
}