"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useMembers } from "@/hooks/use-members";
import { MemberModal } from "@/components/gym/member-modal";
import { MembersTable } from "@/components/gym/members-table";
import type { Member } from "@/lib/firebase/members";

export default function GymMembersPage() {
  const { members, loading, add, edit, remove, toggle } = useMembers();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const handleOpenCreate = () => {
    setEditingMember(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member: Member) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  const handleSave = async (formData: any) => {
    if (editingMember) {
      await edit(editingMember.dni, formData);
    } else {
      await add(formData);
    }
  };

  const handleDelete = (member: Member) => {
    remove(member.dni).catch((error) => {
      console.error("Error deleting member:", error);
      alert("Error al eliminar el miembro. Por favor, intente nuevamente.");
    });
  };

  const handleToggleStatus = (dni: string, currentStatus: "active" | "inactive") => {
    toggle(dni, currentStatus).catch((error) => {
      console.error("Error toggling member status:", error);
      alert("Error al actualizar el estado. Por favor, intente nuevamente.");
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
            GESTIÓN DE MIEMBROS
          </h1>
          <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
            LISTADO DE ALUMNOS ACTIVOS
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider"
        >
          <Plus className="h-4 w-4 mr-2" />
          NUEVO MIEMBRO
        </Button>
      </div>

      {loading ? (
        <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
          <CardContent className="p-6">
            {/* Table Header Skeleton */}
            <div className="grid grid-cols-7 gap-4 mb-4 pb-4 border-b border-zinc-800">
              <Skeleton className="h-4 w-16 bg-zinc-800" />
              <Skeleton className="h-4 w-32 bg-zinc-800" />
              <Skeleton className="h-4 w-28 bg-zinc-800" />
              <Skeleton className="h-4 w-32 bg-zinc-800" />
              <Skeleton className="h-4 w-24 bg-zinc-800" />
              <Skeleton className="h-4 w-24 bg-zinc-800" />
              <Skeleton className="h-4 w-20 bg-zinc-800" />
            </div>

            {/* Table Rows Skeleton */}
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="grid grid-cols-7 gap-4 mb-4 pb-4 border-b border-zinc-800/50 last:border-0"
              >
                <Skeleton className="h-10 w-10 rounded-full bg-zinc-800" />
                <Skeleton className="h-4 w-36 bg-zinc-800" />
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
        <MembersTable
          data={members}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
        />
      )}

      <MemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        initialData={editingMember}
      />
    </div>
  );
}
