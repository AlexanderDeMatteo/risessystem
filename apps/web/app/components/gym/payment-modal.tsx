"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X } from "lucide-react";
import { useMembers } from "@/hooks/use-members";
import { useGymPlans } from "@/hooks/use-gym-plans";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

export function PaymentModal({ isOpen, onClose, onSubmit }: PaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const { members } = useMembers();
  const { plans } = useGymPlans();
  const [formData, setFormData] = useState({
    memberId: "",
    planId: "",
    amount: "",
    method: "cash" as "cash" | "card" | "transfer",
  });

  // Auto-fill amount when plan is selected
  useEffect(() => {
    if (formData.planId) {
      const selectedPlan = plans.find((p) => p.id === formData.planId);
      if (selectedPlan) {
        setFormData((prev) => ({
          ...prev,
          amount: selectedPlan.price.toString(),
        }));
      }
    }
  }, [formData.planId, plans]);

  useEffect(() => {
    if (!isOpen) {
      setFormData({
        memberId: "",
        planId: "",
        amount: "",
        method: "cash",
      });
    }
    setLoading(false);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const selectedMember = members.find((m) => m.dni === formData.memberId);
      const selectedPlan = plans.find((p) => p.id === formData.planId);

      if (!selectedMember || !selectedPlan) {
        alert("Por favor seleccione un miembro y un plan válidos.");
        setLoading(false);
        return;
      }

      const savePromise = onSubmit({
        memberId: formData.memberId,
        memberName: selectedMember.fullName,
        planId: formData.planId,
        planName: selectedPlan.name,
        amount: parseFloat(formData.amount),
        method: formData.method,
      });
      const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 2000));

      await Promise.race([savePromise, timeoutPromise]);

      onClose();
    } catch (error) {
      console.error(error);
      alert("Ocurrió un error, pero la pantalla está desbloqueada.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <Card className="w-full max-w-md bg-zinc-900 border-zinc-800/50 shadow-2xl">
        <CardHeader className="border-b border-zinc-800/50 pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-white font-mono uppercase tracking-wider text-lg">
              Registrar Pago
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-zinc-800 rounded-full h-8 w-8"
            >
              <X className="h-4 w-4 text-zinc-400" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="memberId"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Miembro *
              </Label>
              <select
                id="memberId"
                value={formData.memberId}
                onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
                required
              >
                <option value="">Seleccione un miembro</option>
                {members
                  .filter((m) => m.status === "active")
                  .map((member) => (
                    <option key={member.dni} value={member.dni}>
                      {member.dni} - {member.fullName}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="planId"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Plan *
              </Label>
              <select
                id="planId"
                value={formData.planId}
                onChange={(e) => setFormData({ ...formData, planId: e.target.value })}
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
                required
              >
                <option value="">Seleccione un plan</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} - ${plan.price.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="amount"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Monto *
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="method"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Método de Pago *
              </Label>
              <select
                id="method"
                value={formData.method}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    method: e.target.value as "cash" | "card" | "transfer",
                  })
                }
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
              >
                <option value="cash">Efectivo</option>
                <option value="card">Tarjeta</option>
                <option value="transfer">Transferencia</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 border-zinc-800 text-zinc-300 hover:bg-zinc-800 uppercase text-xs font-bold"
              >
                Cancelar
              </Button>

              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[#ccff00] hover:bg-[#ccff00]/90 text-black uppercase text-xs font-bold"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Guardando...</span>
                  </div>
                ) : (
                  "Registrar"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
