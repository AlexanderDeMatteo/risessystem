"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GymSettingsForm } from "@/components/gym/gym-settings-form";

export default function GymSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white uppercase tracking-tight font-mono">
          CONFIGURACIÓN DEL GIMNASIO
        </h1>
        <p className="text-zinc-400 text-sm uppercase tracking-wider mt-2">
          DATOS DEL LOCAL
        </p>
      </div>

      <Card className="bg-zinc-900/80 border-zinc-800/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-white uppercase tracking-wider">
            Información del Gimnasio
          </CardTitle>
        </CardHeader>
        <CardContent>
          <GymSettingsForm />
        </CardContent>
      </Card>
    </div>
  );
}
