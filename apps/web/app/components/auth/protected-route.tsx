"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: "super-admin" | "gym-owner" | "gym-staff";
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, userRole, loading } = useAuth();
  const router = useRouter();

  // Redirection logic: MUST be before any conditional returns (Rules of Hooks)
  // Only redirect when loading is false and user is not authenticated
  useEffect(() => {
    // Only redirect if we've finished loading AND user is not authenticated
    if (!loading && !user) {
      router.push("/admin/login");
      return;
    }

    // If role is required and we have a userRole value, check it
    // Only redirect if userRole exists and doesn't match (not if it's null)
    if (!loading && user && requiredRole && userRole !== null && userRole.role !== requiredRole) {
      router.push("/admin/login");
      return;
    }
  }, [user, userRole, loading, router, requiredRole]);

  // Show full-screen loading spinner while Firebase initializes
  // DO NOT redirect while loading is true - wait for Firebase to confirm auth state
  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-zinc-950">
        <Loader2 className="h-8 w-8 animate-spin text-[#ccff00]" />
      </div>
    );
  }

  // Don't render children if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  // Allow access if:
  // 1. No role required, OR
  // 2. Role matches required role, OR  
  // 3. userRole is null (offline scenario - allow access temporarily)
  const hasAccess = 
    !requiredRole || 
    userRole?.role === requiredRole || 
    userRole === null;

  if (!hasAccess) {
    return null;
  }

  // Render children only when loading is false and user is authenticated
  return <>{children}</>;
};
