"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X } from "lucide-react";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import type { Member } from "@/lib/firebase/members";
import { useGymPlans } from "@/hooks/use-gym-plans";

interface MemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData: Member | null;
}

export function MemberModal({ isOpen, onClose, onSubmit, initialData }: MemberModalProps) {
  const [loading, setLoading] = useState(false);
  const { plans } = useGymPlans();
  const [formData, setFormData] = useState({
    dni: "",
    fullName: "",
    email: "",
    phone: "",
    photoUrl: "",
    status: "active" as "active" | "inactive",
    planId: "",
    planName: "",
    startDate: "",
    expirationDate: "",
  });

  // Helper function: Add days to a date
  const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  };

  // Helper function: Format date in Spanish
  const formatDateSpanish = (date: Date): string => {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  };

  // Handle plan selection
  const handlePlanChange = (planId: string) => {
    if (!planId) {
      setFormData({
        ...formData,
        planId: "",
        planName: "",
        startDate: "",
        expirationDate: "",
      });
      return;
    }

    const selectedPlan = plans.find((p) => p.id === planId);
    if (selectedPlan) {
      const startDate = new Date();
      const expirationDate = addDays(startDate, selectedPlan.durationDays);

      setFormData({
        ...formData,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        startDate: startDate.toISOString(),
        expirationDate: expirationDate.toISOString(),
      });
    }
  };

  // Calculate preview expiration date
  const expirationDatePreview = useMemo(() => {
    if (!formData.expirationDate) return null;
    const date = new Date(formData.expirationDate);
    if (isNaN(date.getTime())) return null;
    return formatDateSpanish(date);
  }, [formData.expirationDate]);

  useEffect(() => {
    if (initialData) {
      // Extended member type with plan fields (might not exist yet)
      const memberWithPlan = initialData as any;
      setFormData({
        dni: initialData.dni,
        fullName: initialData.fullName,
        email: initialData.email,
        phone: initialData.phone,
        photoUrl: initialData.photoUrl || "",
        status: initialData.status,
        planId: memberWithPlan.planId || "",
        planName: memberWithPlan.planName || "",
        startDate: memberWithPlan.startDate || "",
        expirationDate: memberWithPlan.expirationDate || "",
      });
    } else {
      setFormData({
        dni: "",
        fullName: "",
        email: "",
        phone: "",
        photoUrl: "",
        status: "active",
        planId: "",
        planName: "",
        startDate: "",
        expirationDate: "",
      });
    }
    setLoading(false);
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Explicitly construct memberData to ensure all plan fields are included
      const memberData = {
        dni: formData.dni,
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        photoUrl: formData.photoUrl,
        status: formData.status,
        // Plan fields - explicitly included
        planId: formData.planId || undefined,
        planName: formData.planName || undefined,
        startDate: formData.startDate || undefined,
        expirationDate: formData.expirationDate || undefined,
      };

      const savePromise = onSubmit(memberData);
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
      <Card className="w-full max-w-lg bg-zinc-900 border-zinc-800/50 shadow-2xl max-h-[90vh] flex flex-col">
        <CardHeader className="border-b border-zinc-800/50 pb-4 flex-shrink-0">
          <div className="flex justify-between items-center">
            <CardTitle className="text-white font-mono uppercase tracking-wider text-lg">
              {initialData ? "Editar Miembro" : "Nuevo Miembro"}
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
        <CardContent className="pt-4 pb-4 overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="dni"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                DNI *
              </Label>
              <Input
                id="dni"
                value={formData.dni}
                onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                disabled={loading || !!initialData}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Nombre Completo *
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Correo Electrónico *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="phone"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Teléfono *
              </Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="photoUrl"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                URL de Foto
              </Label>
              <Input
                id="photoUrl"
                value={formData.photoUrl}
                onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                placeholder="https://..."
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="planId"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Asignar Plan
              </Label>
              <select
                id="planId"
                value={formData.planId}
                onChange={(e) => handlePlanChange(e.target.value)}
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
              >
                <option value="">Seleccione un plan</option>
                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} - ${plan.price.toFixed(2)} ({plan.durationDays} días)
                  </option>
                ))}
              </select>
              {expirationDatePreview && (
                <p className="text-xs text-zinc-400 italic">
                  Vence el: {expirationDatePreview}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="status"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Estado *
              </Label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as "active" | "inactive",
                  })
                }
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
              >
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4 sticky bottom-0 bg-zinc-900 pb-2 -mb-2">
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
                  "Guardar"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
