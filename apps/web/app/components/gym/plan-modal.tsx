"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X } from "lucide-react";
import type { GymPlan } from "@/lib/firebase/gym-plans";

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData: GymPlan | null;
}

export function PlanModal({ isOpen, onClose, onSubmit, initialData }: PlanModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    durationDays: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        price: initialData.price.toString(),
        durationDays: initialData.durationDays.toString(),
      });
    } else {
      setFormData({
        name: "",
        price: "",
        durationDays: "",
      });
    }
    setLoading(false);
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const savePromise = onSubmit({
        name: formData.name,
        price: parseFloat(formData.price),
        durationDays: parseInt(formData.durationDays, 10),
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
              {initialData ? "Editar Plan" : "Nuevo Plan"}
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
                htmlFor="name"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Nombre *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                placeholder="Ej: Mensualidad"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="price"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Precio *
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="durationDays"
                className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
              >
                Duración (días) *
              </Label>
              <Input
                id="durationDays"
                type="number"
                min="1"
                value={formData.durationDays}
                onChange={(e) => setFormData({ ...formData, durationDays: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                placeholder="30"
                required
              />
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
