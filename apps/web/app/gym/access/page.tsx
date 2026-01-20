"use client";

import { useState, useRef, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { QrCode, CheckCircle2, XCircle } from "lucide-react";
import { useAccessLogs } from "@/hooks/use-access-logs";
import { registerEntry } from "@/hooks/use-check-in";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export default function GymAccessPage() {
  const { logs, loading } = useAccessLogs(30);
  const [dniInput, setDniInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<"success" | "error" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dniInput.trim() || isProcessing) return;

    setIsProcessing(true);
    setLastResult(null);

    try {
      const result = await registerEntry(dniInput.trim());
      setLastResult(result);
      setDniInput(""); // Clear input after submission

      // Auto-focus again after processing
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    } catch (error) {
      console.error("Error processing entry:", error);
      setLastResult("error");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    if (!timestamp) return "Fecha inválida";
    
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return "Fecha inválida";
    
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(date);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
          CONTROL DE ACCESO
        </h1>
        <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
          REGISTRO DE ENTRADAS
        </p>
      </div>

      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2 mb-4">
            <QrCode className="h-5 w-5 text-zinc-400" />
            <h2 className="text-lg font-semibold text-white uppercase tracking-wider">
              Escanear Acceso
            </h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              ref={inputRef}
              value={dniInput}
              onChange={(e) => setDniInput(e.target.value)}
              placeholder="Ingrese DNI o escanee código..."
              className="h-12 text-lg bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500 focus:ring-[#ccff00]"
              disabled={isProcessing}
              required
            />
            <Button
              type="submit"
              disabled={isProcessing || !dniInput.trim()}
              className="w-full bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider h-12"
            >
              {isProcessing ? "Procesando..." : "Registrar Entrada"}
            </Button>
          </form>

          {/* Feedback message */}
          {lastResult && (
            <div
              className={cn(
                "p-4 rounded-lg border flex items-center gap-3",
                lastResult === "success"
                  ? "bg-green-950/20 border-green-500/30 text-green-400"
                  : "bg-red-950/20 border-red-500/30 text-red-400"
              )}
            >
              {lastResult === "success" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <XCircle className="h-5 w-5" />
              )}
              <span className="font-semibold">
                {lastResult === "success"
                  ? "Acceso autorizado"
                  : "Acceso denegado"}
              </span>
            </div>
          )}

          {/* Recent Access Logs */}
          <div className="space-y-4 pt-6 border-t border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
              Últimos Ingresos
            </h3>

            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-3 rounded-lg bg-zinc-800/30"
                  >
                    <Skeleton className="h-10 w-10 rounded-full bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48 bg-zinc-800" />
                      <Skeleton className="h-3 w-32 bg-zinc-800" />
                    </div>
                  </div>
                ))}
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 uppercase tracking-wider text-sm">
                NO HAY REGISTROS
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-lg transition-colors",
                      log.status === "success"
                        ? "bg-zinc-800/30 hover:bg-zinc-800/50"
                        : "bg-red-950/10 border border-red-500/20"
                    )}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback
                        className={cn(
                          "text-xs",
                          log.status === "success"
                            ? "bg-green-950/50 text-green-400"
                            : "bg-red-950/50 text-red-400"
                        )}
                      >
                        {getInitials(log.memberName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium truncate">
                          {log.memberName}
                        </span>
                        {log.status === "success" ? (
                          <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">
                        <div>DNI: {log.dni}</div>
                        <div>{formatTimestamp(log.timestamp)}</div>
                        {log.errorMessage && (
                          <div className="text-red-400 mt-1">{log.errorMessage}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
