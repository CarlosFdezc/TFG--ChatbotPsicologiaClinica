"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const FormSchema = z.object({
  mode: z.enum(["training", "blind"]),
  difficulty: z.enum(["low", "medium", "high"]),
  resistance: z.enum(["low", "medium", "high"]),
  selectedDisorder: z.enum(["depression", "anxiety", "tlp", "subclinical"]).optional(),
}).refine((data) => {
  if (data.mode === 'training') {
    return !!data.selectedDisorder;
  }
  return true;
}, {
  message: "Debe seleccionar un trastorno para el modo entrenamiento.",
  path: ["selectedDisorder"]
});

export function NewSessionForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      mode: "training",
      difficulty: "medium",
      resistance: "medium",
    },
  });

  const watchMode = form.watch("mode");

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        mode: data.mode,
        difficulty: data.difficulty,
        resistance: data.resistance,
        selectedDisorder: data.mode === 'training' ? data.selectedDisorder : undefined,
      };

      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Ocurrió un error al crear la sesión");
      }

      const responseData = await res.json();
      router.push(`/chat/${responseData.sessionId}`);
    } catch (err: unknown) {
      const e = err as Error;
      setError(e.message);
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-lg border-muted/60">
      <CardHeader className="bg-gray-50/50 border-b">
        <CardTitle className="text-xl text-gray-800">Modalidad de Interacción</CardTitle>
        <CardDescription>
          Personaliza los parámetros del paciente virtual o aventúrate con un caso secreto.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-8">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          
          <Tabs 
            defaultValue="training" 
            onValueChange={(val) => form.setValue("mode", val as "training" | "blind")}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 p-1.5 h-12 bg-gray-100 rounded-lg">
              <TabsTrigger value="training" className="font-semibold text-sm">
                Modo Guiado
              </TabsTrigger>
              <TabsTrigger value="blind" className="font-semibold text-sm">
                Modo Ciego
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="training" className="space-y-6 mt-6 p-6 rounded-xl border bg-blue-50/30">
              <p className="text-sm text-muted-foreground/80 leading-relaxed">
                El perfil clínico es visible de antemano. Este modo está ideado para perfeccionar la aproximación, la validación emocional y la interacción sobre trastornos de los que ya tienes conocimiento teórico.
              </p>
              
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-blue-950">1. Patología / Trastorno Clínico</Label>
                <Select 
                  value={form.watch("selectedDisorder")} 
                  onValueChange={(v) => form.setValue("selectedDisorder", v as "depression" | "anxiety" | "tlp" | "subclinical")}
                  items={{
                    depression: "Trastorno Depresivo Mayor",
                    anxiety: "Trastorno de Ansiedad Generalizada",
                    tlp: "Trastorno Límite de la Personalidad",
                    subclinical: "Malestar emocional no clínico"
                  }}
                >
                  <SelectTrigger className="w-full bg-white h-11">
                    <SelectValue placeholder="Selecciona el trastorno a estudiar..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="depression">Trastorno Depresivo Mayor</SelectItem>
                    <SelectItem value="anxiety">Trastorno de Ansiedad Generalizada</SelectItem>
                    <SelectItem value="tlp">Trastorno Límite de la Personalidad</SelectItem>
                    <SelectItem value="subclinical">Malestar emocional no clínico</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.selectedDisorder && 
                  <span className="text-red-500 text-xs font-semibold">{form.formState.errors.selectedDisorder.message}</span>
                }
              </div>
            </TabsContent>

            <TabsContent value="blind" className="space-y-6 mt-6 p-6 rounded-xl border bg-purple-50/40">
              <p className="text-sm text-purple-900/80 font-medium leading-relaxed">
                Modo de Evaluación Ciega. El sistema asignará un paciente aleatorio con un perfil clínico oculto.
                <br/>
                Deberás realizar las preguntas correctas y, al finalizar, entregar tu hipótesis diagnóstica.
              </p>
            </TabsContent>
            
          </Tabs>

          <div className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">2. Nivel de Resistencia del Paciente</Label>
            <RadioGroup 
              value={form.watch("resistance")} 
              onValueChange={(v) => form.setValue("resistance", v as "low" | "medium" | "high")}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <div className="flex items-center space-x-2 bg-white px-4 py-3 rounded-lg border shadow-sm cursor-pointer hover:bg-gray-50 transition">
                <RadioGroupItem value="low" id="r-low" />
                <Label htmlFor="r-low" className="cursor-pointer font-medium w-full">Baja (Colaborativo)</Label>
              </div>
              <div className="flex items-center space-x-2 bg-white px-4 py-3 rounded-lg border shadow-sm cursor-pointer hover:bg-gray-50 transition border-blue-200">
                <RadioGroupItem value="medium" id="r-med" />
                <Label htmlFor="r-med" className="cursor-pointer font-medium w-full">Media</Label>
              </div>
              <div className="flex items-center space-x-2 bg-white px-4 py-3 rounded-lg border shadow-sm cursor-pointer hover:bg-gray-50 transition text-red-700">
                <RadioGroupItem value="high" id="r-high" />
                <Label htmlFor="r-high" className="cursor-pointer font-medium w-full">Alta (Evasivo)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3 px-1 mt-6">
            <Label className="text-sm font-semibold text-gray-700">
              {watchMode === 'training' ? "3. Dificultad General del Contexto" : "Dificultad del Reto Diagnóstico"}
            </Label>
            <Select 
              value={form.watch("difficulty")} 
              onValueChange={(v) => form.setValue("difficulty", v as "low" | "medium" | "high")}
              items={{
                low: "Fácil",
                medium: "Media",
                high: "Difícil"
              }}
            >
              <SelectTrigger className="w-full sm:w-1/2 h-11 bg-white">
                <SelectValue placeholder="Selecciona la dificultad..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Fácil (Sintomatología de libro, evidente)</SelectItem>
                <SelectItem value="medium">Media (Patrones de conducta estándar)</SelectItem>
                <SelectItem value="high">Difícil (Síntomas complejos o cruzados)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && <div className="text-red-600 font-medium text-sm p-4 bg-red-50 border border-red-200 rounded-lg">{error}</div>}

          <div className="flex justify-end border-t pt-8 mt-4">
            <Button type="submit" disabled={loading} size="lg" className="px-10 h-12 text-md w-full sm:w-auto shadow-md">
              {loading ? "Preparando Entorno Clínico..." : "Comenzar Entrevista"}
            </Button>
          </div>

        </form>
      </CardContent>
    </Card>
  );
}
