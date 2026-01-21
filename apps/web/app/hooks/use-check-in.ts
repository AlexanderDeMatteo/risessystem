"use client";

import { useState, useCallback } from "react";
import { getMember, type Member } from "@/lib/firebase/members";
import { createAccessLog, hasEntryToday } from "@/lib/firebase/access-logs";
import { startOfDay, endOfDay } from "date-fns";

export interface CheckInResult {
  success: boolean;
  status?: "success" | "error" | "warning";
  message: string;
  member?: Member;
  daysRemaining?: number;
  errorReason?: string;
}

/**
 * Process check-in by memberId (DNI from QR code)
 * Returns detailed result with member info or error message
 * This is the core logic shared by both hook and standalone function
 */
async function processCheckInCore(memberId: string): Promise<CheckInResult> {
  try {
    // Get member by DNI (memberId is the DNI)
    const member = await getMember(memberId);

    if (!member) {
      // Member not found
      await createAccessLog({
        dni: memberId,
        memberName: "No encontrado",
        status: "error",
        errorMessage: "Miembro no encontrado",
      });
      return {
        success: false,
        status: "error",
        message: "Miembro no encontrado",
        errorReason: "Miembro no encontrado",
      };
    }

    // Check if member is inactive
    if (member.status === "inactive") {
      await createAccessLog({
        dni: member.dni,
        memberName: member.fullName,
        status: "error",
        errorMessage: "Membresía Inactiva",
      });
      return {
        success: false,
        status: "error",
        message: "Membresía Inactiva",
        errorReason: "Membresía Inactiva",
        member,
      };
    }

    // Check if membership is expired (debt status)
    if (member.expirationDate) {
      const expirationDate = new Date(member.expirationDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      expirationDate.setHours(0, 0, 0, 0);

      if (expirationDate < today) {
        const daysExpired = Math.floor(
          (today.getTime() - expirationDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        await createAccessLog({
          dni: member.dni,
          memberName: member.fullName,
          status: "error",
          errorMessage: `Vencido hace ${daysExpired} días`,
        });
        return {
          success: false,
          status: "error",
          message: `Vencido hace ${daysExpired} días`,
          errorReason: `Vencido hace ${daysExpired} días`,
          member,
        };
      }
    }

    // Check if member already entered today (one entry per day logic)
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const alreadyEnteredToday = await hasEntryToday(member.dni, todayStart, todayEnd);

    if (alreadyEnteredToday) {
      // Return warning - member already entered today
      return {
        success: false,
        status: "warning",
        message: "YA INGRESÓ HOY",
        member,
      };
    }

    // Member is active and valid - success
    const daysRemaining = member.expirationDate
      ? Math.floor(
          (new Date(member.expirationDate).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : undefined;

    await createAccessLog({
      dni: member.dni,
      memberName: member.fullName,
      status: "success",
    });

    return {
      success: true,
      status: "success",
      message: `BIENVENIDO, ${member.fullName}`,
      member,
      daysRemaining,
    };
  } catch (error) {
    console.error("Error processing check-in:", error);
    // Create error log for unexpected errors
    await createAccessLog({
      dni: memberId,
      memberName: "Error",
      status: "error",
      errorMessage: "Error al procesar entrada",
    });
    return {
      success: false,
      status: "error",
      message: "Error al procesar entrada",
      errorReason: "Error al procesar entrada",
    };
  }
}

/**
 * Custom hook for managing check-in operations
 */
export function useCheckIn() {
  const [processing, setProcessing] = useState(false);

  /**
   * Process check-in by memberId (DNI from QR code)
   * Returns detailed result with member info or error message
   */
  async function processCheckIn(memberId: string): Promise<CheckInResult> {
    return processCheckInCore(memberId);
  }

  /**
   * Check-in by DNI with internal processing state management
   * CRITICAL: The finally block MUST execute to unlock the button
   * Also includes a 3-second safety timeout to guarantee unlock
   * Memoized with useCallback to prevent recreation on every render
   */
  const checkInByDni = useCallback(async (dni: string): Promise<CheckInResult> => {
    console.log("[checkInByDni] Iniciando, estableciendo processing=true");
    setProcessing(true);
    
    // Safety timeout: Force unlock after 3 seconds regardless of what happens
    const safetyTimeout = setTimeout(() => {
      console.log("[checkInByDni] ⚠️ Timeout de seguridad: forzando processing=false después de 3 segundos");
      setProcessing(false);
    }, 3000);
    
    try {
      // Query Firestore for the member with this DNI
      const member = await getMember(dni.trim());
      
      if (!member) {
        console.log("[checkInByDni] Miembro no encontrado");
        clearTimeout(safetyTimeout);
        setProcessing(false);
        return {
          success: false,
          status: "error",
          message: "DNI no encontrado",
          errorReason: "DNI no encontrado",
        };
      }
      
      // Call the core processCheckIn logic with member DNI
      // This performs Firestore query & addDoc operations
      console.log("[checkInByDni] Procesando check-in para:", member.dni);
      const result = await processCheckInCore(member.dni);
      console.log("[checkInByDni] Resultado obtenido:", result);
      
      // Clear safety timeout since we completed successfully
      clearTimeout(safetyTimeout);
      
      // Return the result object (success/fail/warning)
      return result;
    } catch (error: any) {
      // Explicitly log errors for debugging (especially Firestore index errors)
      console.error("[checkInByDni] Error capturado:", error);
      
      // Check for Firestore index error
      const errorMessage = error?.message || String(error);
      const isIndexError = 
        error?.code === 'failed-precondition' ||
        errorMessage?.toLowerCase().includes('index') ||
        errorMessage?.toLowerCase().includes('composite index');
      
      if (isIndexError) {
        console.error("⚠️ Firestore Index Required:", error);
        console.error("Por favor, crea el índice compuesto que se muestra en la consola.");
      }
      
      // Clear safety timeout on error
      clearTimeout(safetyTimeout);
      
      // Return error result
      return {
        success: false,
        status: "error",
        message: "Error técnico",
        errorReason: errorMessage,
      };
    } finally {
      // CRITICAL: This MUST execute to unlock the button
      // This runs regardless of success or error
      console.log("[checkInByDni] Finalizando, estableciendo processing=false");
      clearTimeout(safetyTimeout); // Clear timeout in case it's still running
      setProcessing(false);
      console.log("[checkInByDni] processing establecido a false");
    }
  }, []); // Empty deps - function doesn't depend on any props or state

  return {
    processCheckIn,
    checkInByDni,
    processing,
  };
}

/**
 * Standalone processCheckIn function (for use outside of hook context)
 * Returns detailed result with member info or error message
 */
export async function processCheckIn(memberId: string): Promise<CheckInResult> {
  return processCheckInCore(memberId);
}

/**
 * Register a member entry by DNI (legacy function for backward compatibility)
 * Returns "success" if member found and active, "error" otherwise
 */
export async function registerEntry(dni: string): Promise<"success" | "error"> {
  const result = await processCheckInCore(dni);
  return result.success ? "success" : "error";
}
