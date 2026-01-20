"use client";

import { useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, Users, CreditCard, Activity } from "lucide-react";
import { useTenants } from "@/hooks/use-tenants";
import { useSaasPlans } from "@/hooks/use-saas-plans";

export default function DashboardPage() {
  const { tenants } = useTenants();
  const { plans } = useSaasPlans();

  // Calculate metrics
  const metrics = useMemo(() => {
    // Active tenants
    const activeTenants = tenants.filter(tenant => tenant.status === 'active');
    
    // Active plans
    const activePlans = plans.filter(plan => plan.isActive === true);
    
    // Create a map of plans by ID for quick lookup
    const plansMap = new Map(plans.map(plan => [plan.id, plan]));
    
    // Calculate MRR: Sum of prices from active tenants' plans
    let mrr = 0;
    activeTenants.forEach(tenant => {
      if (tenant.planId) {
        const plan = plansMap.get(tenant.planId);
        if (plan) {
          if (plan.billingCycle === 'yearly') {
            mrr += plan.price / 12; // Divide yearly price by 12
          } else if (plan.billingCycle === 'monthly') {
            mrr += plan.price; // Use full monthly price
          }
        }
      }
    });

    return {
      mrr,
      activeGyms: activeTenants.length,
      activePlans: activePlans.length,
    };
  }, [tenants, plans]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
          Dashboard Overview
        </h1>
        <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
          SYSTEM PERFORMANCE METRICS
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Revenue (MRR) Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Ingresos Mensuales (MRR)
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-[#ccff00] font-mono">
              {formatCurrency(metrics.mrr)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              Calculado en base a gimnasios activos
            </p>
          </CardContent>
        </Card>

        {/* Active Gyms Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <Users className="h-4 w-4" />
              Gimnasios Activos
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {metrics.activeGyms}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              Clientes usando la plataforma
            </p>
          </CardContent>
        </Card>

        {/* Active Plans Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Planes Disponibles
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {metrics.activePlans}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              Opciones de suscripción activas
            </p>
          </CardContent>
        </Card>

        {/* System Status Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Estado del Sistema
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono flex items-center gap-2">
              En Línea
              <span className="text-2xl">🟢</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">
              Sistema operando correctamente
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
