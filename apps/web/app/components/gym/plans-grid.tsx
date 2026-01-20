"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import type { GymPlan } from "@/lib/firebase/gym-plans";

interface PlansGridProps {
  plans: GymPlan[];
  onEdit: (plan: GymPlan) => void;
  onDelete: (plan: GymPlan) => void;
}

export function PlansGrid({ plans, onEdit, onDelete }: PlansGridProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(price);
  };

  if (plans.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-400 uppercase tracking-wider">
        NO HAY PLANES REGISTRADOS
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {plans.map((plan) => (
        <Card
          key={plan.id}
          className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm"
        >
          <CardHeader>
            <CardTitle className="text-xl font-bold text-white uppercase tracking-tight font-mono">
              {plan.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-3xl font-bold text-[#ccff00] font-mono">
                {formatPrice(plan.price)}
              </div>
              <div className="text-zinc-400 text-sm mt-1">
                Duración: {plan.durationDays} días
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-zinc-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(plan)}
                className="flex-1 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
              >
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(plan)}
                className="flex-1 border-zinc-800 text-red-400 hover:bg-red-950/20 hover:border-red-500/50"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
