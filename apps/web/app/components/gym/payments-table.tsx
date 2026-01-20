"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Payment } from "@/lib/firebase/payments";

interface PaymentsTableProps {
  data: Payment[];
}

export function PaymentsTable({ data }: PaymentsTableProps) {
  const formatDate = (timestamp: string) => {
    if (!timestamp) return "Fecha inválida";
    
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "Fecha inválida";
    
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      cash: "Efectivo",
      card: "Tarjeta",
      transfer: "Transferencia",
    };
    return labels[method] || method;
  };

  if (data.length === 0) {
    return (
      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-white uppercase tracking-wider">
            Transacciones Recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-zinc-400 uppercase tracking-wider">
            NO HAY TRANSACCIONES
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-white uppercase tracking-wider">
          Transacciones Recientes
        </CardTitle>
        <CardDescription className="text-zinc-400 uppercase tracking-wider text-xs">
          LISTADO DE PAGOS REGISTRADOS
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Fecha
                </th>
                <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Miembro
                </th>
                <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Plan
                </th>
                <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Monto
                </th>
                <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Método
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                >
                  <td className="py-3 px-4 text-zinc-300 text-sm font-mono">
                    {formatDate(payment.timestamp)}
                  </td>
                  <td className="py-3 px-4 text-white font-medium">
                    {payment.memberName}
                  </td>
                  <td className="py-3 px-4 text-zinc-400 text-sm">
                    {payment.planName}
                  </td>
                  <td className="py-3 px-4 text-[#ccff00] font-bold font-mono">
                    {formatAmount(payment.amount)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={cn(
                        "px-2 py-1 rounded text-xs font-mono uppercase tracking-wider",
                        "bg-zinc-800/50 text-zinc-300 border border-zinc-700/50"
                      )}
                    >
                      {getMethodLabel(payment.method)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
