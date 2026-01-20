"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { useSaasPlans } from "@/hooks/use-saas-plans";
import { SaasPlanModal } from "./saas-plan-modal";
import { SaasPlansGrid } from "./saas-plans-grid";
import type { SaasPlan } from "@/lib/firebase/saas-plans";

export default function SaasPlansPage() {
  const { plans, loading, add, edit, remove, toggle } = useSaasPlans();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SaasPlan | null>(null);

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (plan: SaasPlan) => {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
            SaaS Plans
          </h1>
          <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
            Manage Subscription Tiers
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider"
        >
          <Plus className="h-4 w-4 mr-2" /> ADD PLAN
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#ccff00]" />
        </div>
      ) : (
        <SaasPlansGrid 
          plans={plans} 
          onEdit={handleOpenEdit} 
          onDelete={(plan) => remove(plan.id)} 
          onToggleStatus={(id, status) => toggle(id, status)} 
        />
      )}

      <SaasPlanModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        initialData={editingPlan}
      />
    </div>
  );
}