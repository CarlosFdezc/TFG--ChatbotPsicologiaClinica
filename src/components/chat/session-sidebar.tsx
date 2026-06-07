import { ClipboardPen, PowerOff, ShieldAlert, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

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

export function SessionSidebar({ 
  session, 
  onEndSession, 
  onToggleNotes 
}: { 
  session: SimpleSession; 
  onEndSession: () => void; 
  onToggleNotes: () => void; 
}) {
  const isTraining = session.mode === 'training';
  const isActive = session.status === 'active';
  const isEvaluated = session.status === 'evaluated';

  let disorderLabel = "Paciente Desconocido (Caso Ciego)";
  if (isTraining && session.visibleDisorder) {
    if (session.visibleDisorder === 'depression') disorderLabel = "Trastorno Depresivo Mayor";
    else if (session.visibleDisorder === 'anxiety') disorderLabel = "Trastorno de Ansiedad Generalizada";
    else if (session.visibleDisorder === 'tlp') disorderLabel = "Trastorno Límite de la Personalidad";
    else if (session.visibleDisorder === 'subclinical') disorderLabel = "Malestar emocional no clínico";
  } else if (isEvaluated && session.actualDisorder) {
    if (session.actualDisorder === 'depression') disorderLabel = "Trastorno Depresivo Mayor";
    else if (session.actualDisorder === 'anxiety') disorderLabel = "Trastorno de Ansiedad Generalizada";
    else if (session.actualDisorder === 'tlp') disorderLabel = "Trastorno Límite de la Personalidad";
    else if (session.actualDisorder === 'subclinical') disorderLabel = "Malestar emocional no clínico";
  }

  return (
    <aside className="w-72 bg-gray-50 border-r flex flex-col shrink-0 animate-in fade-in duration-300">
      <div className="p-6 border-b bg-white">
        <h3 className="font-bold text-lg text-gray-900 mb-1 capitalize">
          Modo {isTraining ? "Guiado" : "Ciego"}
        </h3>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {isActive ? "Entrevista Activa" : isEvaluated ? "Evaluada" : "Finalizada"}
        </p>
      </div>
      
      <div className="p-6 flex-1 space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Paciente / Caso</p>
          <div className="bg-white border rounded-lg p-3.5 text-sm font-semibold text-gray-800 shadow-sm flex items-center justify-between">
            <span>{disorderLabel}</span>
            {!isTraining && isActive && <ShieldAlert className="w-4 h-4 text-purple-600 animate-pulse shrink-0 ml-2" />}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-gray-500 font-semibold uppercase">Dificultad</p>
            <div className="px-2.5 py-1 bg-gray-200/60 rounded-md text-xs font-semibold text-gray-700 capitalize w-max">
              {session.difficulty}
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-gray-500 font-semibold uppercase">Resistencia</p>
            <div className="px-2.5 py-1 bg-gray-200/60 rounded-md text-xs font-semibold text-gray-700 capitalize w-max">
              {session.resistance}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t space-y-3 bg-white">
        <Button variant="outline" className="w-full justify-start font-semibold border-gray-200" onClick={onToggleNotes}>
          <ClipboardPen className="mr-2 h-4 w-4 text-orange-500" />
          Anotaciones Personales
        </Button>
        {isActive ? (
          <Button variant="destructive" className="w-full justify-start font-semibold shadow-sm" onClick={onEndSession}>
            <PowerOff className="mr-2 h-4 w-4" />
            Finalizar Entrevista
          </Button>
        ) : (
          <div className="flex items-center justify-center p-3.5 bg-green-50 border border-green-200 rounded-lg text-green-800 font-bold text-sm text-center">
            <CheckCircle2 size={16} className="mr-2 shrink-0 text-green-600" />
            {isEvaluated ? "Evaluación Completada" : "Entrevista Cerrada"}
          </div>
        )}
      </div>
    </aside>
  )
}
