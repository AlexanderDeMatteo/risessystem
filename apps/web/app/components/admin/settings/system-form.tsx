"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";

export default function SettingsPage() {
  const { settings, loading: isLoadingData, updateSettings } = useSettings();
  const [formData, setFormData] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);

  // Sincronizar formulario cuando lleguen datos
  useEffect(() => {
    if (!isLoadingData) setFormData(settings);
  }, [settings, isLoadingData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Truco visual: Esperar mínimo 500ms para que el usuario vea que "algo pasó"
      const savePromise = updateSettings(formData);
      const minWait = new Promise(resolve => setTimeout(resolve, 500)); 
      await Promise.all([savePromise, minWait]);
      
      alert("System settings updated!");
    } catch (error) {
      alert("Failed to update settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 animate-in fade-in duration-500">
      {/* HEADER: Se muestra INMEDIATAMENTE, no espera a cargar */}
      <div>
        <h1 className="text-3xl font-bold text-white uppercase font-mono tracking-tight">System Settings</h1>
        <p className="text-zinc-400 text-sm uppercase mt-2 tracking-wider">Manage Global Configuration</p>
      </div>

      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white uppercase font-mono tracking-wider">General Config</CardTitle>
          <CardDescription className="text-zinc-400 text-xs uppercase">Control site-wide variables</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingData ? (
            /* 💀 SKELETON UI: ESTO ES EL SECRETO DE LA VELOCIDAD */
            /* En lugar de un spinner, mostramos la forma del formulario en gris */
            <div className="space-y-8 py-2">
              <div className="space-y-2">
                <div className="h-3 w-24 bg-zinc-800 rounded animate-pulse" /> {/* Label Falso */}
                <div className="h-10 w-full bg-zinc-800/50 rounded animate-pulse" /> {/* Input Falso */}
              </div>
              <div className="space-y-2">
                <div className="h-3 w-32 bg-zinc-800 rounded animate-pulse" /> 
                <div className="h-10 w-full bg-zinc-800/50 rounded animate-pulse" /> 
              </div>
              <div className="flex justify-between items-center p-4 border border-zinc-800/50 rounded">
                <div className="space-y-2">
                   <div className="h-4 w-40 bg-zinc-800 rounded animate-pulse" />
                   <div className="h-2 w-24 bg-zinc-800 rounded animate-pulse" />
                </div>
                <div className="h-6 w-10 bg-zinc-800 rounded-full animate-pulse" />
              </div>
              <div className="h-10 w-32 bg-zinc-800 rounded animate-pulse" /> {/* Botón Falso */}
            </div>
          ) : (
            /* 📝 FORMULARIO REAL: Aparece suavemente cuando llegan los datos */
            <form onSubmit={handleSave} className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">
              
              <div className="space-y-2">
                <Label className="text-zinc-400 text-xs uppercase font-bold tracking-wider">Site Name</Label>
                <Input 
                  value={formData.siteName}
                  onChange={e => setFormData({...formData, siteName: e.target.value})}
                  className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00] focus:border-[#ccff00]" 
                  placeholder="My SaaS"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-400 text-xs uppercase font-bold tracking-wider">Support Email</Label>
                <Input 
                  value={formData.supportEmail}
                  onChange={e => setFormData({...formData, supportEmail: e.target.value})}
                  className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00] focus:border-[#ccff00]" 
                  placeholder="support@example.com"
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-zinc-800 rounded bg-zinc-950/30 hover:bg-zinc-950/50 transition-colors">
                <div>
                  <Label className="text-white uppercase font-bold tracking-wider text-sm cursor-pointer" htmlFor="maintenance">Maintenance Mode</Label>
                  <p className="text-xs text-zinc-500 mt-1">Disable access for non-admins</p>
                </div>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input 
                    id="maintenance"
                    type="checkbox"
                    checked={formData.maintenanceMode}
                    onChange={e => setFormData({...formData, maintenanceMode: e.target.checked})}
                    className="peer sr-only"
                  />
                  <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ccff00]"></div>
                </div>
              </div>

              <Button 
                disabled={isSaving} 
                type="submit" 
                className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black font-bold uppercase tracking-wider w-full sm:w-auto"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2"/> : <Save className="h-4 w-4 mr-2"/>}
                Save Configuration
              </Button>

            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}