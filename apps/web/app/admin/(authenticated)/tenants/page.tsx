// apps/web/app/admin/tenants/page.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { useTenants } from "@/hooks/use-tenants"; // Tu nuevo hook
import { TenantModal } from "./tenant-modal"; // Tu nuevo componente
import { TenantsTable } from "./tenants-table"; // (Asume que extrajiste la tabla similar al modal)
import type { Tenant } from "@/lib/firebase/tenants";

export default function TenantsPage() {
  // 1. Lógica extraída al Hook
  const { tenants, loading, add, edit, remove, toggle } = useTenants();
  
  // 2. Estado local solo para UI
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);

  // 3. Handlers simplificados
  const handleOpenCreate = () => {
    setEditingTenant(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setIsModalOpen(true);
  };

  const handleSave = async (formData: any) => {
    if (editingTenant) {
      await edit(editingTenant.id, formData);
    } else {
      await add(formData);
    }
  };

  // Wrappers to match TenantsTable prop signatures
  const handleDelete = (tenant: Tenant) => {
    remove(tenant.id).catch((error) => {
      console.error("Error deleting tenant:", error);
      alert("Failed to delete tenant. Please try again.");
    });
  };

  const handleToggleStatus = (id: string, currentStatus: "active" | "suspended") => {
    toggle(id, currentStatus).catch((error) => {
      console.error("Error toggling tenant status:", error);
      alert("Failed to update status. Please try again.");
    });
  };

  const handleLoginAs = (tenant: Tenant) => {
    // TODO: Implement tenant impersonation
    alert(`Login as tenant functionality coming soon for: ${tenant.name}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
            Tenants Management
          </h1>
          <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
            Manage Gym Accounts
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider"
        >
          <Plus className="h-4 w-4 mr-2" /> ADD TENANT
        </Button>
      </div>

      {/* Table Section */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#ccff00]" />
        </div>
      ) : (
        /* Asume que creamos un componente TenantsTable para renderizar la tabla */
        /* Pasamos las funciones del hook directamente */
        <TenantsTable 
            data={tenants} 
            onEdit={handleOpenEdit} 
            onDelete={handleDelete} 
            onToggleStatus={handleToggleStatus}
            onLoginAs={handleLoginAs}
        />
      )}

      {/* Modal Section */}
      <TenantModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        initialData={editingTenant}
      />
    </div>
  );
}