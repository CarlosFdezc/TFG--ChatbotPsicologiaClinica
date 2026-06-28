"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle } from "lucide-react";

interface SimpleSession {
  id: string;
  mode: string;
  difficulty: string;
  resistance: string;
  actualDisorder: string | null;
  visibleDisorder: string | null;
  status: string;
  startedAt: string | Date;
  endedAt: string | Date | null;
  evaluatedAt: string | Date | null;
  studentDiagnosis: string | null;
  diagnosisCorrect: boolean | null;
  studentJustification: string | null;
}

export function DiagnosisResultForm({ 
  session, 
  onCancel, 
  onSuccess 
}: { 
  session: SimpleSession; 
  onCancel?: () => void; 
  onSuccess: () => void; 
}) {
  const [studentDiagnosis, setStudentDiagnosis] = useState("");
  const [studentJustification, setStudentJustification] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentDiagnosis) {
      setError("Por favor, selecciona un diagnóstico.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          studentDiagnosis,
          studentJustification: studentJustification.trim() || null
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Error al enviar diagnóstico");
      }
      
      onSuccess();
    } catch(err: unknown) {
      console.error(err);
      const e = err as Error;
      setError(e.message || "Ocurrió un error al procesar la evaluación.");
      setLoading(false);
    }
  }

  return (
    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md flex justify-center items-center p-4 z-50 animate-in fade-in duration-300">
      <div className="bg-white max-w-lg w-full rounded-2xl shadow-2xl p-8 border border-gray-100 flex flex-col space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Evaluación Diagnóstica</h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            La entrevista clínica con el paciente ha finalizado. Por favor, emite tu diagnóstico clínico e introduce tu justificación diagnóstica.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="font-semibold text-sm text-gray-800">
              Diagnóstico Principal <span className="text-red-500">*</span>
            </Label>
            <Select 
              onValueChange={(val) => setStudentDiagnosis(val || '')} 
              value={studentDiagnosis}
              items={{
                depression: "Trastorno Depresivo Mayor",
                anxiety: "Trastorno de Ansiedad Generalizada",
                tlp: "Trastorno Límite de la Personalidad",
                subclinical: "Malestar emocional no clínico"
              }}
            >
              <SelectTrigger className="w-full bg-white h-11 border-gray-200">
                <SelectValue placeholder="Selecciona el trastorno..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="depression">Trastorno Depresivo Mayor</SelectItem>
                <SelectItem value="anxiety">Trastorno de Ansiedad Generalizada</SelectItem>
                <SelectItem value="tlp">Trastorno Límite de la Personalidad</SelectItem>
                <SelectItem value="subclinical">Malestar emocional no clínico</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="font-semibold text-sm text-gray-800">
              Justificación Clínica <span className="text-muted-foreground font-normal">(Opcional)</span>
            </Label>
            <textarea 
              value={studentJustification}
              onChange={(e) => setStudentJustification(e.target.value)}
              placeholder="Escribe aquí los síntomas observados, criterios de resistencia u observaciones que respaldan tu hipótesis diagnóstica..."
              className="w-full border border-gray-200 rounded-lg p-3 h-28 resize-none outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-sm leading-relaxed"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex items-center space-x-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-4 flex justify-end space-x-3 border-t">
            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
                Cancelar
              </Button>
            )}
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 font-semibold px-6 shadow-sm">
              {loading ? "Evaluando diagnóstico..." : "Terminar y Evaluar Sesión"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
