"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, DollarSign, Activity, AlertCircle } from "lucide-react";
import { useGymStats } from "@/hooks/use-gym-stats";

export default function GymDashboardPage() {
  const { stats, loading } = useGymStats();

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
          PANEL DE CONTROL
        </h1>
        <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
          RESUMEN OPERATIVO
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Miembros Activos Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <Users className="h-4 w-4" />
              Miembros Activos
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {loading ? (
                <Skeleton className="h-9 w-20 bg-zinc-800" />
              ) : (
                stats.activeMembers
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-4 w-32 bg-zinc-800" />
            ) : (
              <p className="text-zinc-400 text-sm">Total de miembros activos</p>
            )}
          </CardContent>
        </Card>

        {/* Ingresos del Mes Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Ingresos del Mes
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-[#ccff00] font-mono">
              {loading ? (
                <Skeleton className="h-9 w-24 bg-zinc-800" />
              ) : (
                formatAmount(stats.monthlyRevenue)
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-4 w-28 bg-zinc-800" />
            ) : (
              <p className="text-zinc-400 text-sm">Ingresos del mes actual</p>
            )}
          </CardContent>
        </Card>

        {/* Asistencias Hoy Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Asistencias Hoy
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {loading ? (
                <Skeleton className="h-9 w-16 bg-zinc-800" />
              ) : (
                stats.todayAttendance
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-4 w-36 bg-zinc-800" />
            ) : (
              <p className="text-zinc-400 text-sm">Asistencias registradas hoy</p>
            )}
          </CardContent>
        </Card>

        {/* Por Vencer Card */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Por Vencer
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {loading ? (
                <Skeleton className="h-9 w-16 bg-zinc-800" />
              ) : (
                stats.expiringSoon
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-4 w-40 bg-zinc-800" />
            ) : (
              <p className="text-zinc-400 text-sm">Membresías próximas a vencer</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
