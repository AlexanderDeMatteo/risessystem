"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X } from "lucide-react";
import type { Tenant } from "@/lib/firebase/tenants";
import { useSaasPlans } from "@/hooks/use-saas-plans";

interface TenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData: Tenant | null;
}

export function TenantModal({ isOpen, onClose, onSubmit, initialData }: TenantModalProps) {
  const [loading, setLoading] = useState(false);
  const { plans } = useSaasPlans();
  const [formData, setFormData] = useState({
    name: "", email: "", planId: "", status: "active"
  });

  // Filter active plans
  const activePlans = plans.filter(plan => plan.isActive === true);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        email: initialData.email,
        planId: initialData.planId || "",
        status: initialData.status as string,
      });
    } else {
      setFormData({ name: "", email: "", planId: "", status: "active" });
    }
    setLoading(false);
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // TRUCO DE INGENIERÍA: "Race Condition"
      // Competencia: ¿Quién gana? ¿La base de datos o un temporizador de 2 segundos?
      // Si la DB tarda mucho, el temporizador gana y cerramos el modal para no bloquearte.
      
      const savePromise = onSubmit(formData);
      const timeoutPromise = new Promise(resolve => setTimeout(resolve, 2000));

      await Promise.race([savePromise, timeoutPromise]);
      
      // Si llegamos aquí, asumimos éxito (o timeout tolerado)
      onClose();
      
    } catch (error) {
      console.error(error);
      alert("Something went wrong, but we unlocked the screen.");
    } finally {
      // SIEMPRE liberamos el estado de carga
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
              {initialData ? "Editar Gimnasio" : "Nuevo Gimnasio"}
            </CardTitle>
            {/* CORRECCIÓN 1: Quitamos disabled={loading} para que SIEMPRE puedas cerrar */}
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
              <Label htmlFor="name" className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Nombre del Gimnasio *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={loading} // Los inputs sí se bloquean para evitar doble escritura
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Correo Electrónico *</Label>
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
              <Label htmlFor="planId" className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Plan de Suscripción *</Label>
              <select
                id="planId"
                value={formData.planId}
                onChange={(e) => setFormData({ ...formData, planId: e.target.value })}
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
                required
              >
                <option value="">Selecciona un Plan</option>
                {activePlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} - ${plan.price}/{plan.billingCycle}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status" className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Estado *</Label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                disabled={loading}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
              >
                <option value="active">Activo</option>
                <option value="suspended">Suspendido</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              {/* CORRECCIÓN 2: El botón Cancelar SIEMPRE está activo */}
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
                ) : "Guardar"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}