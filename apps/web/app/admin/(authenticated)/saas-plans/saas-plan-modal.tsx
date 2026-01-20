"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X, Plus, Minus } from "lucide-react";
import type { SaasPlan } from "@/lib/firebase/saas-plans";

interface SaasPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData: SaasPlan | null;
}

export function SaasPlanModal({ isOpen, onClose, onSubmit, initialData }: SaasPlanModalProps) {
  const [loading, setLoading] = useState(false);
  const [newFeature, setNewFeature] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    billingCycle: "monthly" as "monthly" | "yearly",
    features: [] as string[],
    isActive: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        price: initialData.price.toString(),
        billingCycle: initialData.billingCycle,
        features: [...initialData.features],
        isActive: initialData.isActive,
      });
    } else {
      setFormData({
        name: "",
        price: "",
        billingCycle: "monthly",
        features: [],
        isActive: true,
      });
    }
    setNewFeature("");
    setLoading(false);
  }, [initialData, isOpen]);

  const handleAddFeature = () => {
    if (newFeature.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()],
      }));
      setNewFeature("");
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price < 0) throw new Error("Invalid price");

      const submitData = {
        ...formData,
        price: price
      };

      // TRUCO DE SEGURIDAD (Race Condition)
      const savePromise = onSubmit(submitData);
      const timeoutPromise = new Promise(resolve => setTimeout(resolve, 2000));

      await Promise.race([savePromise, timeoutPromise]);
      
      onClose();
    } catch (error) {
      console.error(error);
      alert("Error saving plan. Please check inputs.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <Card className="w-full max-w-lg bg-zinc-900 border-zinc-800/50 shadow-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b border-zinc-800/50 pb-4 sticky top-0 bg-zinc-900 z-10">
          <div className="flex justify-between items-center">
            <CardTitle className="text-white font-mono uppercase tracking-wider text-lg">
              {initialData ? "Edit Plan" : "Create Plan"}
            </CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-zinc-800">
              <X className="h-4 w-4 text-zinc-400" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* NAME */}
            <div className="space-y-2">
              <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Plan Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={loading}
                className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                placeholder="e.g. Pro Plan"
                required
              />
            </div>

            {/* PRICE & CYCLE */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Price *</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  disabled={loading}
                  className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Billing Cycle</Label>
                <select
                  value={formData.billingCycle}
                  onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value as any })}
                  disabled={loading}
                  className="w-full h-10 px-3 rounded-md border border-zinc-800 bg-zinc-950 text-white text-sm focus:ring-[#ccff00]"
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>

            {/* FEATURES MANAGER */}
            <div className="space-y-2">
              <Label className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Features</Label>
              <div className="flex gap-2">
                <Input
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddFeature())}
                  disabled={loading}
                  className="bg-zinc-950 border-zinc-800 text-white focus:ring-[#ccff00]"
                  placeholder="Add a feature (Press Enter)"
                />
                <Button type="button" onClick={handleAddFeature} disabled={loading || !newFeature.trim()} variant="outline" className="border-zinc-800 text-zinc-300">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Feature List */}
              <div className="space-y-1 mt-2 max-h-32 overflow-y-auto">
                {formData.features.map((feature, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded bg-zinc-950 border border-zinc-800/50">
                    <span className="text-zinc-300 text-sm">{feature}</span>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveFeature(index)} className="h-6 w-6 text-zinc-500 hover:text-red-400">
                      <Minus className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* IS ACTIVE */}
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                disabled={loading}
                className="h-4 w-4 rounded border-zinc-800 bg-zinc-950 text-[#ccff00] focus:ring-[#ccff00]"
              />
              <Label htmlFor="isActive" className="text-zinc-300 text-sm">Plan is Active</Label>
            </div>

            {/* ACTIONS */}
            <div className="flex gap-3 pt-4 border-t border-zinc-800/50">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 border-zinc-800 text-zinc-300 uppercase text-xs font-bold">
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1 bg-[#ccff00] hover:bg-[#ccff00]/90 text-black uppercase text-xs font-bold">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : initialData ? "Update Plan" : "Create Plan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}