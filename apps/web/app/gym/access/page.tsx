"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { QrCode, CheckCircle2, XCircle, Camera, CameraOff, AlertTriangle, Search, Calendar } from "lucide-react";
import { useAccessLogs } from "@/hooks/use-access-logs";
import { useAccessHistory } from "@/hooks/use-access-history";
import { useCheckIn, type CheckInResult } from "@/hooks/use-check-in";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Scanner } from "@yudiel/react-qr-scanner";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { es } from "date-fns/locale";

// Helper function to safely format dates from Firestore
const safeFormatDate = (date: any) => {
  if (!date) return "--";
  try {
    // Case 1: Firestore Timestamp (has .toDate())
    if (typeof date.toDate === 'function') {
      return format(date.toDate(), "dd MMM, HH:mm", { locale: es });
    }
    // Case 2: String or standard Date
    return format(new Date(date), "dd MMM, HH:mm", { locale: es });
  } catch (error) {
    return "--";
  }
};

// Helper function to format full date and time for history table
const formatFullDateTime = (date: any) => {
  if (!date) return "--";
  try {
    let dateObj: Date;
    if (typeof date.toDate === 'function') {
      dateObj = date.toDate();
    } else {
      dateObj = new Date(date);
    }
    return format(dateObj, "dd/MM/yyyy, HH:mm", { locale: es });
  } catch (error) {
    return "--";
  }
};

// Monthly History View Component
function MonthlyHistoryView() {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [searchTerm, setSearchTerm] = useState("");
  
  const { logs, loading, error } = useAccessHistory(selectedYear, selectedMonth);

  // Filter logs by search term (name or DNI)
  const filteredLogs = logs.filter((log) => {
    if (!searchTerm.trim()) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      log.memberName.toLowerCase().includes(searchLower) ||
      log.dni.toLowerCase().includes(searchLower)
    );
  });

  // Calculate stats
  const totalAsistencias = filteredLogs.filter((log) => log.status === "success").length;
  const totalDenegados = filteredLogs.filter((log) => log.status === "error").length;
  
  // Calculate peak day (day with most logs)
  const dayCounts: Record<number, number> = {};
  filteredLogs.forEach((log) => {
    try {
      let dateObj: Date;
      if (typeof log.timestamp === 'string') {
        dateObj = new Date(log.timestamp);
      } else {
        dateObj = new Date();
      }
      const day = dateObj.getDate();
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    } catch (e) {
      // Skip invalid dates
    }
  });
  
  const peakDay = Object.entries(dayCounts).reduce((max, [day, count]) => {
    return count > max.count ? { day: parseInt(day), count } : max;
  }, { day: 0, count: 0 });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  // Generate years (current year and 2 years back)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 3 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-zinc-400" />
            <h2 className="text-lg font-semibold text-white uppercase tracking-wider">
              Filtros
            </h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Month Picker */}
            <div className="space-y-2">
              <label className="text-xs text-zinc-400 uppercase tracking-wider">
                Mes
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
              >
                {months.map((month, index) => (
                  <option key={index} value={index}>
                    {month}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Picker */}
            <div className="space-y-2">
              <label className="text-xs text-zinc-400 uppercase tracking-wider">
                Año
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#ccff00]"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="space-y-2">
              <label className="text-xs text-zinc-400 uppercase tracking-wider">
                Buscar
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input
                  type="text"
                  placeholder="Nombre o DNI..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500 focus:ring-[#ccff00]"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-zinc-400 text-xs uppercase tracking-wider mb-2">
                Total Asistencias
              </p>
              <p className="text-3xl font-bold text-green-400">{totalAsistencias}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-zinc-400 text-xs uppercase tracking-wider mb-2">
                Accesos Denegados
              </p>
              <p className="text-3xl font-bold text-red-400">{totalDenegados}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-zinc-400 text-xs uppercase tracking-wider mb-2">
                Día Pico
              </p>
              <p className="text-3xl font-bold text-[#ccff00]">
                {peakDay.count > 0 ? `Día ${peakDay.day}` : "--"}
              </p>
              {peakDay.count > 0 && (
                <p className="text-xs text-zinc-400 mt-1">
                  {peakDay.count} entradas
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* History Table */}
      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <h2 className="text-lg font-semibold text-white uppercase tracking-wider">
            Registro de Entradas - {months[selectedMonth]} {selectedYear}
          </h2>
        </CardHeader>
        <CardContent>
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
          ) : error ? (
            <div className="text-center py-8 text-red-400 uppercase tracking-wider text-sm">
              {error}
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-zinc-400 uppercase tracking-wider text-sm">
              NO HAY REGISTROS PARA ESTE PERÍODO
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                      Fecha y Hora
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                      Miembro
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                      Estado
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                      Notas
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="py-3 px-4 text-zinc-300 text-sm font-mono">
                        {formatFullDateTime(log.timestamp)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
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
                          <div>
                            <div className="text-white font-medium">
                              {log.memberName}
                            </div>
                            <div className="text-xs text-zinc-400">
                              DNI: {log.dni}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "px-2 py-1 rounded text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1",
                            log.status === "success"
                              ? "bg-green-950/50 text-green-400 border border-green-500/30"
                              : "bg-red-950/50 text-red-400 border border-red-500/30"
                          )}
                        >
                          {log.status === "success" ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              Permitido
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" />
                              Denegado
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-zinc-400 text-sm">
                        {log.errorMessage || (log.status === "success" ? "Acceso permitido" : "--")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function GymAccessPage() {
  const { logs, loading } = useAccessLogs(30);
  const { checkInByDni, processing } = useCheckIn();
  const [dniInput, setDniInput] = useState("");
  const [checkInResult, setCheckInResult] = useState<CheckInResult | null>(null);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const successAudioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);
  const warningAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio feedback
  useEffect(() => {
    // Create beep sounds using Web Audio API
    const createBeep = (frequency: number, duration: number, type: 'success' | 'error' | 'warning') => {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        if (type === 'warning') {
          // Warning: Two-tone beep (higher then lower)
          const oscillator1 = audioContext.createOscillator();
          const oscillator2 = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator1.connect(gainNode);
          oscillator2.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator1.frequency.value = 600;
          oscillator2.frequency.value = 400;
          oscillator1.type = 'sine';
          oscillator2.type = 'sine';
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
          
          oscillator1.start(audioContext.currentTime);
          oscillator2.start(audioContext.currentTime);
          oscillator1.stop(audioContext.currentTime + duration);
          oscillator2.stop(audioContext.currentTime + duration);
        } else {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.value = frequency;
          oscillator.type = type === 'success' ? 'sine' : 'sawtooth';
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + duration);
        }
      } catch (error) {
        console.warn("Audio feedback not available:", error);
      }
    };

    successAudioRef.current = { play: () => createBeep(800, 0.2, 'success') } as any;
    errorAudioRef.current = { play: () => createBeep(200, 0.3, 'error') } as any;
    warningAudioRef.current = { play: () => createBeep(500, 0.4, 'warning') } as any;
  }, []);

  // Debug: Log processing state changes
  useEffect(() => {
    console.log("[GymAccessPage] Estado processing cambió a:", processing);
  }, [processing]);

  // Auto-focus on input when component mounts
  useEffect(() => {
    if (inputRef.current && !cameraEnabled) {
      inputRef.current.focus();
    }
  }, [cameraEnabled]);

  const handleCheckIn = useCallback(async (memberId: string) => {
    // Only prevent if currently processing (network call in progress)
    if (processing) {
      console.log("[handleCheckIn] Ya está procesando, ignorando");
      return;
    }

    console.log("[handleCheckIn] Iniciando check-in para:", memberId);
    // Clear previous result
    setCheckInResult(null);

    // 1. Call Hook (Button locks via 'processing' state)
    const result = await checkInByDni(memberId);
    
    // 2. Hook finishes -> 'processing' becomes false -> Button UNLOCKS IMMEDIATELY.
    // The finally block in checkInByDni guarantees this happens
    console.log("[handleCheckIn] Check-in completado, resultado:", result);
    console.log("[handleCheckIn] Estado processing debería ser false ahora");
    
    // 3. Show Result Overlay (separate from network loading state)
    setCheckInResult(result);

    // Play audio feedback
    if (result.success) {
      successAudioRef.current?.play();
    } else if (result.status === 'warning') {
      warningAudioRef.current?.play();
    } else {
      errorAudioRef.current?.play();
    }

    // 4. Start 3-second Timer to clear the Overlay and Input
    // This does NOT affect the button state (processing is already false)
    setTimeout(() => {
      setCheckInResult(null); // Hide Overlay
      setDniInput(""); // Clear Input
      
      // Auto-focus on input if camera is disabled
      if (inputRef.current && !cameraEnabled) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 100);
      }
    }, 3000);
  }, [processing, checkInByDni, cameraEnabled]);

  const handleQRScan = useCallback((results: any[]) => {
    // Only check processing state (network loading), not overlay state
    if (results && results.length > 0 && !processing) {
      const firstResult = results[0];
      const memberId = firstResult.rawValue || firstResult;
      if (memberId) {
        handleCheckIn(memberId);
      }
    }
  }, [handleCheckIn, processing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dniInput.trim() || processing) return;
    
    // handleCheckIn uses checkInByDni which manages processing state internally
    // The hook's finally block guarantees setProcessing(false) is always called
    // Button unlocks immediately after network call completes, regardless of overlay
    await handleCheckIn(dniInput.trim());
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

      <Tabs defaultValue="scanner" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="scanner">Scanner / En Vivo</TabsTrigger>
          <TabsTrigger value="history">Historial Mensual</TabsTrigger>
        </TabsList>

        {/* Tab 1: Scanner / En Vivo */}
        <TabsContent value="scanner" className="space-y-6">
          {/* Split View: Scanner and Recent Entries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left/Top: Camera Viewfinder */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-zinc-400" />
                <h2 className="text-lg font-semibold text-white uppercase tracking-wider">
                  Escanear Código QR
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCameraEnabled(!cameraEnabled)}
                className="text-zinc-400 hover:text-white"
              >
                {cameraEnabled ? (
                  <CameraOff className="h-4 w-4" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* QR Scanner */}
            {cameraEnabled && (
              <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-zinc-950 border-2 border-zinc-800">
                <Scanner
                  onScan={handleQRScan}
                  onError={(error) => {
                    console.error("QR Scanner error:", error);
                  }}
                  containerStyle={{
                    width: "100%",
                    height: "100%",
                  }}
                  videoStyle={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-4 border-2 border-[#ccff00] rounded-lg opacity-50" />
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                    <QrCode className="h-16 w-16 text-[#ccff00] opacity-20 mx-auto" />
                  </div>
                </div>
              </div>
            )}

            {/* Manual Entry Fallback */}
            <div className="space-y-2">
              <p className="text-xs text-zinc-400 uppercase tracking-wider">
                O ingrese DNI manualmente
              </p>
              <form onSubmit={handleSubmit} className="space-y-2">
                <Input
                  ref={inputRef}
                  value={dniInput}
                  onChange={(e) => setDniInput(e.target.value)}
                  placeholder="Ingrese DNI..."
                  className="h-10 text-sm bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-500 focus:ring-[#ccff00]"
                  disabled={processing}
                />
                <Button
                  type="submit"
                  disabled={processing || !dniInput.trim()}
                  className="w-full bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider h-10 text-sm"
                >
                  {processing ? "Procesando..." : "Registrar Entrada"}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        {/* Right/Bottom: Recent Entries Feed */}
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardHeader>
            <h2 className="text-lg font-semibold text-white uppercase tracking-wider">
              Últimos Ingresos
            </h2>
          </CardHeader>
          <CardContent>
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
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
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
                        <div>{safeFormatDate(log.timestamp)}</div>
                        {log.errorMessage && (
                          <div className="text-red-400 mt-1">{log.errorMessage}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
        </TabsContent>

        {/* Tab 2: Historial Mensual */}
        <TabsContent value="history">
          <MonthlyHistoryView />
        </TabsContent>
      </Tabs>

      {/* Visual Feedback Overlay */}
      {/* Overlay visibility depends on checkInResult !== null (separate from processing state) */}
      {checkInResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity opacity-100"
          onClick={() => setCheckInResult(null)}
        >
          <div
            className={cn(
              "relative p-8 rounded-2xl border-4 shadow-2xl max-w-md w-full mx-4 text-center",
              checkInResult.success
                ? "bg-green-950/95 border-green-500 text-green-100"
                : checkInResult.status === 'warning'
                ? "bg-orange-950/95 border-orange-500 text-orange-100"
                : "bg-red-950/95 border-red-500 text-red-100"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {checkInResult.success ? (
              <>
                <CheckCircle2 className="h-20 w-20 mx-auto mb-4 text-green-400" />
                <h2 className="text-3xl font-bold mb-4 uppercase tracking-wider">
                  {checkInResult.message}
                </h2>
                {checkInResult.member && (
                  <div className="space-y-3">
                    {checkInResult.member.photoUrl && (
                      <Avatar className="h-24 w-24 mx-auto">
                        <AvatarImage
                          src={checkInResult.member.photoUrl}
                          alt={checkInResult.member.fullName}
                        />
                        <AvatarFallback className="bg-green-950/50 text-green-400 text-2xl">
                          {getInitials(checkInResult.member.fullName)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    {checkInResult.daysRemaining !== undefined && (
                      <p className="text-lg font-semibold">
                        {checkInResult.daysRemaining > 0
                          ? `${checkInResult.daysRemaining} días restantes`
                          : "Membresía vencida"}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : checkInResult.status === 'warning' ? (
              <>
                <AlertTriangle className="h-20 w-20 mx-auto mb-4 text-orange-400" />
                <h2 className="text-3xl font-bold mb-4 uppercase tracking-wider">
                  {checkInResult.message}
                </h2>
                <p className="text-xl font-semibold mb-4">
                  Retener al usuario en recepción
                </p>
                {checkInResult.member && (
                  <div className="space-y-3">
                    {checkInResult.member.photoUrl && (
                      <Avatar className="h-24 w-24 mx-auto">
                        <AvatarImage
                          src={checkInResult.member.photoUrl}
                          alt={checkInResult.member.fullName}
                        />
                        <AvatarFallback className="bg-orange-950/50 text-orange-400 text-2xl">
                          {getInitials(checkInResult.member.fullName)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <p className="text-lg font-medium">
                      {checkInResult.member.fullName}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                <XCircle className="h-20 w-20 mx-auto mb-4 text-red-400" />
                <h2 className="text-3xl font-bold mb-4 uppercase tracking-wider">
                  ACCESO DENEGADO
                </h2>
                <p className="text-xl font-semibold">{checkInResult.message}</p>
                {checkInResult.member && checkInResult.member.photoUrl && (
                  <Avatar className="h-16 w-16 mx-auto mt-4">
                    <AvatarImage
                      src={checkInResult.member.photoUrl}
                      alt={checkInResult.member.fullName}
                    />
                    <AvatarFallback className="bg-red-950/50 text-red-400">
                      {getInitials(checkInResult.member.fullName)}
                    </AvatarFallback>
                  </Avatar>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
