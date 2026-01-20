"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Edit, Trash2, Power, PowerOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SaasPlan } from "@/lib/firebase/saas-plans";

interface SaasPlansGridProps {
  plans: SaasPlan[];
  onEdit: (plan: SaasPlan) => void;
  onDelete: (plan: SaasPlan) => void;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
}

export function SaasPlansGrid({ plans, onEdit, onDelete, onToggleStatus }: SaasPlansGridProps) {
  
  const formatPrice = (price: number, cycle: "monthly" | "yearly") => {
    return `$${price.toFixed(2)}/${cycle === "monthly" ? "mo" : "yr"}`;
  };

  if (plans.length === 0) {
    return (
      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardContent className="py-12 text-center text-zinc-400 uppercase tracking-wider">
          NO PLANS FOUND
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {plans.map((plan) => (
        <Card key={plan.id} className={cn("bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm transition-all hover:border-[#ccff00]/30", !plan.isActive && "opacity-60 grayscale")}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-white uppercase tracking-tight font-mono text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-[#ccff00] text-2xl font-bold mt-1 font-mono">
                  {formatPrice(plan.price, plan.billingCycle)}
                </CardDescription>
              </div>
              <span className={cn("px-2 py-1 rounded text-[10px] font-mono uppercase tracking-wider border", plan.isActive ? "bg-green-950/30 text-green-400 border-green-500/30" : "bg-red-950/30 text-red-400 border-red-500/30")}>
                {plan.isActive ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>
            <CardDescription className="text-zinc-500 text-xs uppercase tracking-wider mt-1">
              {plan.billingCycle} Billing
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-2 min-h-[80px]">
              <p className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Features</p>
              {plan.features.length === 0 ? (
                <p className="text-zinc-600 text-xs italic">No features listed</p>
              ) : (
                <ul className="space-y-1">
                  {plan.features.slice(0, 5).map((feat, i) => (
                    <li key={i} className="text-zinc-300 text-sm flex items-start gap-2">
                      <span className="text-[#ccff00] text-xs mt-1">●</span>
                      <span className="text-xs">{feat}</span>
                    </li>
                  ))}
                  {plan.features.length > 5 && <li className="text-zinc-500 text-xs pl-4">...and more</li>}
                </ul>
              )}
            </div>

            <div className="flex gap-2 pt-4 border-t border-zinc-800/50">
              <Button variant="ghost" size="sm" onClick={() => onToggleStatus(plan.id, plan.isActive)} className={cn("flex-1 h-8 text-xs", plan.isActive ? "text-zinc-400 hover:text-yellow-400" : "text-zinc-400 hover:text-green-400")}>
                {plan.isActive ? <><PowerOff className="h-3 w-3 mr-1"/> Disable</> : <><Power className="h-3 w-3 mr-1"/> Enable</>}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEdit(plan)} className="flex-1 h-8 text-xs text-zinc-400 hover:text-blue-400 hover:bg-zinc-800">
                <Edit className="h-3 w-3 mr-1" /> Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(plan)} className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-zinc-800">
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}