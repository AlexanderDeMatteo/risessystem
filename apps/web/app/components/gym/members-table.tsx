"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Edit, Trash2, Power, PowerOff, Search, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Member } from "@/lib/firebase/members";
import { QrModal } from "./members/qr-modal";

// Extended member type to include plan and expiration (optional fields)
interface MemberWithPlan extends Member {
  planName?: string;
  expirationDate?: string;
}

interface MembersTableProps {
  data: Member[];
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  onToggleStatus: (dni: string, currentStatus: "active" | "inactive") => void;
}

export function MembersTable({
  data,
  onEdit,
  onDelete,
  onToggleStatus,
}: MembersTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "expired" | "upcoming"
  >("all");
  const [selectedMemberQr, setSelectedMemberQr] = useState<Member | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper function: Calculate difference in days between two dates
  const differenceInDays = (date1: Date, date2: Date): number => {
    const diffTime = date1.getTime() - date2.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Helper function: Format date as dd/MM/yyyy
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "--";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Calculate days left for expiration
  const getExpirationInfo = (member: MemberWithPlan) => {
    if (!member.expirationDate) {
      return { daysLeft: null, formattedDate: "--" };
    }

    const expirationDate = new Date(member.expirationDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expirationDate.setHours(0, 0, 0, 0);

    if (isNaN(expirationDate.getTime())) {
      return { daysLeft: null, formattedDate: "--" };
    }

    const daysLeft = differenceInDays(expirationDate, today);
    const formattedDate = formatDate(member.expirationDate);

    return { daysLeft, formattedDate };
  };

  // Filter members based on search and status
  const filteredMembers = useMemo(() => {
    let filtered = [...data];

    // Search filter: matches fullName OR dni (case insensitive)
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(
        (member) =>
          member.fullName.toLowerCase().includes(searchLower) ||
          member.dni.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const fiveDaysLater = new Date(today);
    fiveDaysLater.setDate(fiveDaysLater.getDate() + 5);

    switch (statusFilter) {
      case "active":
        // Since expirationDate doesn't exist yet, use status === 'active'
        // When expirationDate is added, use: expirationDate > Today
        filtered = filtered.filter((member) => member.status === "active");
        break;
      case "expired":
        // Since expirationDate doesn't exist yet, use status === 'inactive'
        // When expirationDate is added, use: expirationDate < Today
        filtered = filtered.filter((member) => member.status === "inactive");
        break;
      case "upcoming":
        // Since expirationDate doesn't exist yet, show empty
        // When expirationDate is added, use: Today < expirationDate <= Today + 5 days
        filtered = [];
        break;
      case "all":
      default:
        // Show everything
        break;
    }

    return filtered;
  }, [data, searchTerm, statusFilter]);

  return (
    <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white uppercase tracking-wider font-mono">
          Miembros ({filteredMembers.length})
        </CardTitle>
        <CardDescription className="text-zinc-400 uppercase tracking-wider text-xs">
          LISTADO DE ALUMNOS
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Filter Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              type="text"
              placeholder="Buscar por nombre o DNI..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-500 focus:ring-[#ccff00]"
            />
          </div>

          {/* Filter Toggles */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("all")}
              className={cn(
                "uppercase text-xs font-bold tracking-wider",
                statusFilter === "all"
                  ? "bg-[#ccff00] hover:bg-[#ccff00]/90 text-black"
                  : "border-zinc-800 text-zinc-300 hover:bg-zinc-800"
              )}
            >
              Todos
            </Button>
            <Button
              variant={statusFilter === "active" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("active")}
              className={cn(
                "uppercase text-xs font-bold tracking-wider",
                statusFilter === "active"
                  ? "bg-green-950/50 hover:bg-green-950/70 text-green-400 border border-green-500/30"
                  : "border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:border-green-500/30"
              )}
            >
              Activos
            </Button>
            <Button
              variant={statusFilter === "upcoming" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("upcoming")}
              className={cn(
                "uppercase text-xs font-bold tracking-wider",
                statusFilter === "upcoming"
                  ? "bg-yellow-950/50 hover:bg-yellow-950/70 text-yellow-400 border border-yellow-500/30"
                  : "border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:border-yellow-500/30"
              )}
            >
              Por Vencer
            </Button>
            <Button
              variant={statusFilter === "expired" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("expired")}
              className={cn(
                "uppercase text-xs font-bold tracking-wider",
                statusFilter === "expired"
                  ? "bg-red-950/50 hover:bg-red-950/70 text-red-400 border border-red-500/30"
                  : "border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:border-red-500/30"
              )}
            >
              Vencidos
            </Button>
          </div>
        </div>

        {/* Table */}
        {data.length === 0 ? (
          <div className="text-center py-12 text-zinc-400 uppercase tracking-wider">
            NO HAY MIEMBROS REGISTRADOS
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="text-center py-12 text-zinc-400 uppercase tracking-wider">
            No se encontraron resultados para tu búsqueda
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Foto
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Nombre
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    DNI
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Plan
                  </th>
                  <th className="hidden md:table-cell text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Teléfono
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Vencimiento
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Estado
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => {
                  const memberWithPlan = member as MemberWithPlan;
                  const expirationInfo = getExpirationInfo(memberWithPlan);
                  
                  return (
                    <tr
                      key={member.id}
                      className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={member.photoUrl} alt={member.fullName} />
                          <AvatarFallback className="bg-zinc-800 text-zinc-400">
                            {getInitials(member.fullName)}
                          </AvatarFallback>
                        </Avatar>
                      </td>
                      <td className="py-3 px-4 text-white font-medium">
                        {member.fullName}
                      </td>
                      <td className="py-3 px-4 text-zinc-300 text-sm font-mono">
                        {member.dni}
                      </td>
                      <td className="py-3 px-4">
                        {memberWithPlan.planName ? (
                          <span className="text-zinc-300 text-sm font-medium">
                            {memberWithPlan.planName}
                          </span>
                        ) : (
                          <span className="text-zinc-500 text-sm italic">
                            Sin Plan
                          </span>
                        )}
                      </td>
                      <td className="hidden md:table-cell py-3 px-4 text-zinc-400 text-sm">
                        {member.email}
                      </td>
                      <td className="py-3 px-4 text-zinc-400 text-sm">
                        {member.phone}
                      </td>
                      <td className="py-3 px-4">
                        {expirationInfo.daysLeft === null ? (
                          <span className="text-zinc-500 text-sm">--</span>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <span
                              className={cn(
                                "px-2 py-1 rounded text-xs font-mono uppercase tracking-wider inline-block w-fit",
                                expirationInfo.daysLeft < 0
                                  ? "bg-red-950/70 text-red-400 border border-red-500/50"
                                  : expirationInfo.daysLeft <= 3
                                  ? "bg-yellow-950/70 text-yellow-400 border border-yellow-500/50"
                                  : "bg-green-950/50 text-green-400 border border-green-500/30"
                              )}
                            >
                              {expirationInfo.daysLeft < 0
                                ? `Vencido hace ${Math.abs(expirationInfo.daysLeft)} días`
                                : expirationInfo.daysLeft <= 3
                                ? `Vence en ${expirationInfo.daysLeft} días`
                                : `Quedan ${expirationInfo.daysLeft} días`}
                            </span>
                            <span className="text-zinc-500 text-xs">
                              {expirationInfo.formattedDate}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "px-2 py-1 rounded text-xs font-mono uppercase tracking-wider",
                            member.status === "active"
                              ? "bg-green-950/50 text-green-400 border border-green-500/30"
                              : "bg-red-950/50 text-red-400 border border-red-500/30"
                          )}
                        >
                          {member.status === "active" ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedMemberQr(member);
                              setShowQrModal(true);
                            }}
                            className="h-8 w-8 text-zinc-400 hover:text-[#ccff00] hover:bg-zinc-800"
                            title="Ver código de acceso"
                          >
                            <QrCode className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onToggleStatus(member.dni, member.status)}
                            className={cn(
                              "h-8 w-8",
                              member.status === "active"
                                ? "text-zinc-400 hover:text-yellow-400 hover:bg-zinc-800"
                                : "text-zinc-400 hover:text-green-400 hover:bg-zinc-800"
                            )}
                            title={
                              member.status === "active"
                                ? "Desactivar Miembro"
                                : "Activar Miembro"
                            }
                          >
                            {member.status === "active" ? (
                              <PowerOff className="h-4 w-4" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(member)}
                            className="h-8 w-8 text-zinc-400 hover:text-blue-400 hover:bg-zinc-800"
                            title="Editar Miembro"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onDelete(member)}
                            className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
                            title="Eliminar Miembro"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      {/* QR Code Modal */}
      {selectedMemberQr && (
        <QrModal
          isOpen={showQrModal}
          onClose={() => {
            setShowQrModal(false);
            setSelectedMemberQr(null);
          }}
          memberId={selectedMemberQr.dni}
          memberName={selectedMemberQr.fullName}
        />
      )}
    </Card>
  );
}
