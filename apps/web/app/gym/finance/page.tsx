"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { DollarSign, Plus } from "lucide-react";
import { usePayments } from "@/hooks/use-payments";
import { PaymentModal } from "@/components/gym/payment-modal";
import { PaymentsTable } from "@/components/gym/payments-table";

export default function GymFinancePage() {
  const { payments, loading, todayTotal, monthTotal, registerPayment } = usePayments();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleSave = async (formData: any) => {
    await registerPayment(
      formData.memberId,
      formData.planId,
      formData.amount,
      formData.method,
      formData.memberName,
      formData.planName
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
            CAJA Y FINANZAS
          </h1>
          <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
            MOVIMIENTOS Y PAGOS
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider"
        >
          <Plus className="h-4 w-4 mr-2" />
          REGISTRAR PAGO
        </Button>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Ingresos Hoy
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-[#ccff00] font-mono">
              {loading ? (
                <Skeleton className="h-9 w-24 bg-zinc-800" />
              ) : (
                formatAmount(todayTotal)
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Mes
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {loading ? (
                <Skeleton className="h-9 w-28 bg-zinc-800" />
              ) : (
                formatAmount(monthTotal)
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Transacciones
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white font-mono">
              {loading ? (
                <Skeleton className="h-9 w-20 bg-zinc-800" />
              ) : (
                payments.length
              )}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white uppercase tracking-wider">
              Transacciones Recientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Table Header Skeleton */}
            <div className="grid grid-cols-5 gap-4 mb-4 pb-4 border-b border-zinc-800">
              <Skeleton className="h-4 w-24 bg-zinc-800" />
              <Skeleton className="h-4 w-32 bg-zinc-800" />
              <Skeleton className="h-4 w-28 bg-zinc-800" />
              <Skeleton className="h-4 w-24 bg-zinc-800" />
              <Skeleton className="h-4 w-20 bg-zinc-800" />
            </div>

            {/* Table Rows Skeleton */}
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="grid grid-cols-5 gap-4 mb-4 pb-4 border-b border-zinc-800/50 last:border-0"
              >
                <Skeleton className="h-4 w-28 bg-zinc-800" />
                <Skeleton className="h-4 w-36 bg-zinc-800" />
                <Skeleton className="h-4 w-24 bg-zinc-800" />
                <Skeleton className="h-4 w-24 bg-zinc-800" />
                <Skeleton className="h-4 w-20 bg-zinc-800" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <PaymentsTable data={payments} />
      )}

      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />
    </div>
  );
}
