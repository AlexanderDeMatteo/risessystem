"use client";

import { useState, FormEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { settings, loading, updateSettings } = useSettings();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    siteName: "",
    supportEmail: "",
    maintenanceMode: false,
  });

  // Update form data when settings load
  useEffect(() => {
    if (!loading) {
      setFormData({
        siteName: settings.siteName || "",
        supportEmail: settings.supportEmail || "",
        maintenanceMode: settings.maintenanceMode || false,
      });
    }
  }, [settings, loading]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const minimumDelay = new Promise((resolve) => setTimeout(resolve, 500));
      const updatePromise = updateSettings(formData);
      await Promise.all([updatePromise, minimumDelay]);
      alert("Settings updated successfully!");
    } catch (error: any) {
      console.error("Error updating settings:", error);
      alert(`Failed to update settings: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  // ❌ BORRAMOS EL BLOQUE "IF LOADING RETURN..."

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header: SIEMPRE VISIBLE (No espera carga) */}
      <div>
        <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
          Settings
        </h1>
        <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
          MANAGE SYSTEM PREFERENCES
        </p>
      </div>

      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white uppercase tracking-tight font-mono">
            SYSTEM CONFIGURATION
          </CardTitle>
          <CardDescription className="text-zinc-400 text-xs uppercase tracking-wider">
            GLOBAL SYSTEM SETTINGS
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            /* 💀 SKELETON UI: Se muestra MIENTRAS carga */
            <div className="space-y-6 py-2">
              <div className="space-y-2">
                <div className="h-4 w-24 bg-zinc-800 rounded animate-pulse" /> {/* Label */}
                <div className="h-10 w-full bg-zinc-800/50 rounded animate-pulse" /> {/* Input */}
              </div>
              <div className="space-y-2">
                <div className="h-4 w-32 bg-zinc-800 rounded animate-pulse" /> 
                <div className="h-10 w-full bg-zinc-800/50 rounded animate-pulse" /> 
              </div>
              <div className="flex items-center gap-3 py-2">
                 <div className="h-6 w-11 bg-zinc-800 rounded-full animate-pulse" /> {/* Switch */}
                 <div className="h-4 w-20 bg-zinc-800 rounded animate-pulse" />
              </div>
              <div className="h-10 w-32 bg-zinc-800 rounded animate-pulse" /> {/* Button */}
            </div>
          ) : (
            /* 📝 FORMULARIO REAL: Se muestra al terminar de cargar */
            <form onSubmit={handleSubmit} className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-2">
                <Label htmlFor="siteName" className="text-zinc-300 text-xs uppercase tracking-wider">Site Name</Label>
                <Input
                  id="siteName"
                  value={formData.siteName}
                  onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                  disabled={saving}
                  className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                  placeholder="RisesSystem"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supportEmail" className="text-zinc-300 text-xs uppercase tracking-wider">Support Email</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={formData.supportEmail}
                  onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
                  disabled={saving}
                  className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                  placeholder="support@risessystem.com"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300 text-xs uppercase tracking-wider">Maintenance Mode</Label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, maintenanceMode: !formData.maintenanceMode })}
                    disabled={saving}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#ccff00] focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:opacity-50",
                      formData.maintenanceMode ? "bg-[#ccff00]" : "bg-zinc-800"
                    )}
                  >
                    <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform", formData.maintenanceMode ? "translate-x-6" : "translate-x-1")} />
                  </button>
                  <span className="text-sm text-zinc-400 font-mono uppercase tracking-wider">
                    {formData.maintenanceMode ? "ENABLED" : "DISABLED"}
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <Button type="submit" disabled={saving} className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider">
                  {saving ? (
                    <><Loader2 className="h-4 w-4 animate-spin mr-2" /> SAVING...</>
                  ) : (
                    "SAVE SETTINGS"
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}