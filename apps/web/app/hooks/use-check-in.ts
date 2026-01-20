"use client";

import { findMemberByDni } from "@/lib/firebase/members";
import { createAccessLog } from "@/lib/firebase/access-logs";

/**
 * Register a member entry by DNI
 * Returns "success" if member found and active, "error" otherwise
 */
export async function registerEntry(dni: string): Promise<"success" | "error"> {
  try {
    // Query members collection by DNI
    const member = await findMemberByDni(dni);

    if (!member) {
      // Member not found
      await createAccessLog({
        dni,
        memberName: "No encontrado",
        status: "error",
        errorMessage: "Miembro no encontrado",
      });
      return "error";
    }

    if (member.status !== "active") {
      // Member found but inactive
      await createAccessLog({
        dni,
        memberName: member.fullName,
        status: "error",
        errorMessage: "Miembro inactivo",
      });
      return "error";
    }

    // Member found and active - success
    await createAccessLog({
      dni,
      memberName: member.fullName,
      status: "success",
    });

    return "success";
  } catch (error) {
    console.error("Error registering entry:", error);
    // Create error log for unexpected errors
    await createAccessLog({
      dni,
      memberName: "Error",
      status: "error",
      errorMessage: "Error al procesar entrada",
    });
    return "error";
  }
}
