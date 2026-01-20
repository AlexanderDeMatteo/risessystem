"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useGymPlans } from "@/hooks/use-gym-plans";
import { PlanModal } from "@/components/gym/plan-modal";
import { PlansGrid } from "@/components/gym/plans-grid";
import type { GymPlan } from "@/lib/firebase/gym-plans";

export default function GymPlansPage() {
  const { plans, loading, add, edit, remove } = useGymPlans();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<GymPlan | null>(null);

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (plan: GymPlan) => {
    setEditingPlan(plan);
    setIsModalOpen(true);
  };

  const handleSave = async (formData: any) => {
    if (editingPlan) {
      await edit(editingPlan.id, formData);
    } else {
      await add(formData);
    }
  };

  const handleDelete = (plan: GymPlan) => {
    remove(plan.id).catch((error) => {
      console.error("Error deleting plan:", error);
      alert("Error al eliminar el plan. Por favor, intente nuevamente.");
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
            PLANES Y MEMBRESÍAS
          </h1>
          <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
            CONFIGURACIÓN DE PRECIOS DEL GIMNASIO
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider"
        >
          <Plus className="h-4 w-4 mr-2" />
          CREAR PLAN
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card
              key={i}
              className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm"
            >
              <CardHeader>
                <CardTitle className="text-xl font-bold text-white uppercase tracking-tight font-mono">
                  <Skeleton className="h-6 w-24 bg-zinc-800" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Skeleton className="h-8 w-32 bg-zinc-800 mb-2" />
                  <Skeleton className="h-4 w-20 bg-zinc-800" />
                </div>
                <Skeleton className="h-4 w-full bg-zinc-800" />
                <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                <div className="space-y-2 pt-4">
                  <Skeleton className="h-3 w-full bg-zinc-800" />
                  <Skeleton className="h-3 w-full bg-zinc-800" />
                  <Skeleton className="h-3 w-2/3 bg-zinc-800" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <PlansGrid
          plans={plans}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
        />
      )}

      <PlanModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        initialData={editingPlan}
      />
    </div>
  );
}
