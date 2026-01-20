"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGymSettings } from "@/hooks/use-gym-settings";
import { Loader2 } from "lucide-react";

export function GymSettingsForm() {
  const { settings, loading, updateSettings } = useGymSettings();
  const [formData, setFormData] = useState({
    gymName: "",
    address: "",
    phone: "",
    logoUrl: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Update form when settings load
  useEffect(() => {
    setFormData({
      gymName: settings.gymName,
      address: settings.address,
      phone: settings.phone,
      logoUrl: settings.logoUrl || "",
    });
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setShowSuccess(false);

    try {
      await updateSettings(formData);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Error al guardar la configuración. Por favor, intente nuevamente.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nombre del Gimnasio */}
      <div className="space-y-2">
        <Label
          htmlFor="gymName"
          className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
        >
          Nombre del Gimnasio *
        </Label>
        {loading ? (
          <div className="h-10 w-full bg-zinc-800 rounded animate-pulse" />
        ) : (
          <Input
            id="gymName"
            value={formData.gymName}
            onChange={(e) => setFormData({ ...formData, gymName: e.target.value })}
            disabled={isSaving}
            className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
            required
          />
        )}
      </div>

      {/* Dirección */}
      <div className="space-y-2">
        <Label
          htmlFor="address"
          className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
        >
          Dirección *
        </Label>
        {loading ? (
          <div className="h-10 w-full bg-zinc-800 rounded animate-pulse" />
        ) : (
          <Input
            id="address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            disabled={isSaving}
            className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
            required
          />
        )}
      </div>

      {/* Teléfono */}
      <div className="space-y-2">
        <Label
          htmlFor="phone"
          className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
        >
          Teléfono *
        </Label>
        {loading ? (
          <div className="h-10 w-full bg-zinc-800 rounded animate-pulse" />
        ) : (
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={isSaving}
            className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
            required
          />
        )}
      </div>

      {/* Logo URL */}
      <div className="space-y-2">
        <Label
          htmlFor="logoUrl"
          className="text-zinc-400 text-xs uppercase tracking-wider font-semibold"
        >
          URL del Logo
        </Label>
        {loading ? (
          <div className="h-10 w-full bg-zinc-800 rounded animate-pulse" />
        ) : (
          <Input
            id="logoUrl"
            type="url"
            value={formData.logoUrl}
            onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
            disabled={isSaving}
            className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
            placeholder="https://..."
          />
        )}
      </div>

      {/* Logo Preview */}
      {formData.logoUrl && !loading && (
        <div className="space-y-2">
          <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">
            Vista Previa del Logo
          </Label>
          <div className="flex items-center gap-4">
            <img
              src={formData.logoUrl}
              alt="Logo preview"
              className="h-20 w-20 object-contain rounded-lg border border-zinc-800 bg-zinc-950 p-2"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        </div>
      )}

      {/* Submit Button */}
      <div className="pt-4">
        {loading ? (
          <div className="h-10 w-32 bg-zinc-800 rounded animate-pulse" />
        ) : (
          <div className="flex items-center gap-4">
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-[#ccff00] hover:bg-[#ccff00]/90 text-black uppercase text-xs font-bold"
            >
              {isSaving ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Guardando...</span>
                </div>
              ) : (
                "Guardar Configuración"
              )}
            </Button>
            {showSuccess && (
              <span className="text-green-400 text-sm font-semibold">
                ✓ Configuración guardada exitosamente
              </span>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
