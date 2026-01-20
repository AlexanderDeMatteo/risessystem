"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Power, PowerOff, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tenant } from "@/lib/firebase/tenants";

interface TenantsTableProps {
  data: Tenant[];
  onEdit: (tenant: Tenant) => void;
  onDelete: (tenant: Tenant) => void;
  onToggleStatus: (id: string, currentStatus: "active" | "suspended") => void;
  onLoginAs: (tenant: Tenant) => void;
}

export function TenantsTable({ 
  data, 
  onEdit, 
  onDelete, 
  onToggleStatus,
  onLoginAs 
}: TenantsTableProps) {

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-white uppercase tracking-wider font-mono">
          Active Tenants ({data.length})
        </CardTitle>
        <CardDescription className="text-zinc-400 uppercase tracking-wider text-xs">
          LIST OF ALL REGISTERED GYMS
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="text-center py-12 text-zinc-400 uppercase tracking-wider">
            NO TENANTS FOUND
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Plan ID
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Created
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((tenant) => (
                  <tr
                    key={tenant.id}
                    className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 text-white font-medium">
                      {tenant.name}
                    </td>
                    <td className="py-3 px-4 text-zinc-300 text-sm">
                      {tenant.email}
                    </td>
                    <td className="py-3 px-4 text-zinc-400 text-sm font-mono">
                      {tenant.planId || "-"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "px-2 py-1 rounded text-xs font-mono uppercase tracking-wider",
                          tenant.status === "active"
                            ? "bg-green-950/50 text-green-400 border border-green-500/30"
                            : "bg-red-950/50 text-red-400 border border-red-500/30"
                        )}
                      >
                        {tenant.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-zinc-400 text-sm font-mono">
                      {formatDate(tenant.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onLoginAs(tenant)}
                          className="h-8 w-8 text-zinc-400 hover:text-[#ccff00] hover:bg-zinc-800"
                          title="Login as Tenant"
                        >
                          <LogIn className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onToggleStatus(tenant.id, tenant.status)}
                          className={cn(
                            "h-8 w-8",
                            tenant.status === "active"
                              ? "text-zinc-400 hover:text-yellow-400 hover:bg-zinc-800"
                              : "text-zinc-400 hover:text-green-400 hover:bg-zinc-800"
                          )}
                          title={
                            tenant.status === "active"
                              ? "Suspend Tenant"
                              : "Activate Tenant"
                          }
                        >
                          {tenant.status === "active" ? (
                            <PowerOff className="h-4 w-4" />
                          ) : (
                            <Power className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(tenant)}
                          className="h-8 w-8 text-zinc-400 hover:text-blue-400 hover:bg-zinc-800"
                          title="Edit Tenant"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(tenant)}
                          className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
                          title="Delete Tenant"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
