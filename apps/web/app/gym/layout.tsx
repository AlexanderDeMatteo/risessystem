"use client";

import { ReactNode } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { GymSidebar } from "@/components/gym/gym-sidebar";
import { GymHeader } from "@/components/gym/gym-header";
import { ProtectedRoute } from "@/components/auth/protected-route";

export default function GymLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <GymSidebar />
        <SidebarInset className="flex flex-col min-h-screen bg-zinc-950">
          <GymHeader />
          <main className="flex-1 overflow-y-auto">
            <div className="container mx-auto p-6">
              {children}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
