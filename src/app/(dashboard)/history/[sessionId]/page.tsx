import { getCurrentUserWithProfile } from "@/lib/auth/guards";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Clock, Info, UserRoundSearch, Target, CheckCircle2, XCircle, FileText } from "lucide-react";

export const metadata = { title: "Detalle | Historial Clínico" };

const DISORDER_MAP: Record<string, string> = {
  depression: "Trastorno Depresivo Mayor",
  anxiety: "Trastorno de Ansiedad Generalizada",
  tlp: "Trastorno Límite de la Personalidad"
};

const FEEDBACK_MAP: Record<string, string> = {
  depression: "El caso correspondía a trastorno depresivo mayor. Las pistas principales eran el ánimo deprimido persistente, la anhedonia y la pérdida de energía.",
  anxiety: "El caso correspondía a trastorno de ansiedad generalizada. Las pistas principales eran la preocupación excesiva, la tensión sostenida y la dificultad para controlar el malestar.",
  tlp: "El caso correspondía a trastorno límite de la personalidad. Las pistas principales eran la inestabilidad emocional, las dificultades interpersonales y la reactividad afectiva."
};

export default async function HistoryDetailPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentUserWithProfile();
  if (!current) redirect("/login");

  const { sessionId } = await params;

  let session = null;
  try {
    session = await prisma.session.findUnique({
      where: { id: sessionId, userId: current.user.id }
    });
  } catch (e) {
    console.error("Error loading session:", e);
  }

  if (!session) return notFound();

  // Compute duration
  let durationText = "Desconocida";
  if (session.startedAt && session.endedAt) {
    const diffMs = new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime();
    const diffSecs = Math.max(0, Math.floor(diffMs / 1000));
    durationText = `${Math.floor(diffSecs / 60)}m ${diffSecs % 60}s`;
  }

  const isEvaluated = session.status === 'evaluated';

  // Determine label for the disorder
  let disorderLabel = "Paciente Desconocido (Caso Ciego)";
  if (session.mode === 'training' && session.visibleDisorder) {
    disorderLabel = DISORDER_MAP[session.visibleDisorder] || session.visibleDisorder;
  } else if (isEvaluated && session.actualDisorder) {
    disorderLabel = DISORDER_MAP[session.actualDisorder] || session.actualDisorder;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="flex items-center space-x-4">
        <Link href="/history">
          <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 border-gray-200"><ArrowLeft size={18} /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Expediente de Intervención</h1>
          <p className="text-sm text-muted-foreground">{new Date(session.createdAt).toLocaleString()} • ID: {session.id.split('-')[0]}</p>
        </div>
        <div className="ml-auto">
          <Badge className="bg-gray-800 text-white shadow-sm px-3 uppercase text-xs">{session.status}</Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Context info card */}
        <Card className="shadow-sm border-gray-200">
          <CardHeader className="bg-gray-50/50 pb-4 border-b">
            <CardTitle className="text-lg flex items-center text-gray-800 font-bold">
              <Info className="mr-2 h-5 w-5 text-blue-500" /> Datos del Contexto
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase">Modalidad</p>
                <p className="font-semibold text-gray-900 mt-1 capitalize">{session.mode === 'training' ? 'Entrenamiento' : 'Ciego'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase">Dificultad</p>
                <p className="font-semibold text-gray-900 mt-1 capitalize">{session.difficulty}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase">Duración</p>
                <p className="font-semibold text-gray-900 mt-1 flex items-center"><Clock size={16} className="mr-1 text-gray-400" /> {durationText}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase">Resistencia</p>
                <p className="font-semibold text-gray-900 mt-1 capitalize">{session.resistance}</p>
              </div>
            </div>
            
            <div className="pt-4 border-t mt-4">
              <p className="text-xs text-gray-500 font-semibold uppercase">Enfoque Clínico Asignado</p>
              <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mt-2 text-blue-900 font-semibold text-sm">
                 {disorderLabel}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Diagnosis Attempt / Evaluation Result */}
        {isEvaluated ? (
          <Card className="shadow-sm border-purple-200">
            <CardHeader className={`pb-4 border-b ${session.diagnosisCorrect ? 'bg-green-50/70 border-green-200 text-green-900' : 'bg-red-50/70 border-red-200 text-red-900'}`}>
              <CardTitle className="text-lg flex items-center font-bold">
                <Target className="mr-2 h-5 w-5" /> Evaluación Diagnóstica
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-5">
              <div className="flex items-center space-x-3 p-4 rounded-lg bg-gray-50 border">
                {session.diagnosisCorrect ? <CheckCircle2 className="h-8 w-8 text-green-500 shrink-0" /> : <XCircle className="h-8 w-8 text-red-500 shrink-0" />}
                <div>
                  <h3 className={`font-bold ${session.diagnosisCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {session.diagnosisCorrect ? 'Diagnóstico Acertado' : 'Diagnóstico Fallado'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">Finalizado en {durationText}</p>
                </div>
              </div>

              <div>
                 <p className="text-xs text-gray-500 font-semibold uppercase">Tu Hipótesis</p>
                 <p className="font-semibold text-gray-900 mt-1">
                   {DISORDER_MAP[session.studentDiagnosis!] || session.studentDiagnosis}
                 </p>
              </div>

              <div className="border-t pt-4">
                 <p className="text-xs text-gray-500 font-semibold uppercase">Diagnóstico Real (Ground Truth)</p>
                 <p className="font-semibold text-gray-900 mt-1">
                   {DISORDER_MAP[session.actualDisorder!] || session.actualDisorder}
                 </p>
              </div>

              {session.studentJustification && (
                <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 mt-2 text-sm text-amber-900 italic">
                  &ldquo;{session.studentJustification}&rdquo;
                </div>
              )}

              <div className="border-t pt-4 bg-purple-50/40 p-4 rounded-xl border border-purple-100">
                <h5 className="font-bold text-xs text-purple-950 uppercase tracking-wide flex items-center">
                  <FileText size={14} className="mr-1 text-purple-600" /> Retroalimentación Clínica
                </h5>
                <p className="text-xs text-purple-900 leading-relaxed mt-1.5">
                  {FEEDBACK_MAP[session.actualDisorder] || "No hay explicación disponible para este trastorno."}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm flex flex-col justify-center items-center p-8 bg-gray-50 border-gray-200 text-center">
            <UserRoundSearch className="h-12 w-12 text-gray-300 mb-3" />
            <h3 className="font-semibold text-gray-700">Sin Evaluación Diagnóstica</h3>
            <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
              Esta sesión no ha sido evaluada aún. Es necesario completar la entrevista y enviar el diagnóstico desde la sala de chat.
            </p>
            <Link href={`/chat/${session.id}`} className="mt-5">
              <Button className="bg-blue-600 hover:bg-blue-700 font-semibold">Ir a Sala de Chat</Button>
            </Link>
          </Card>
        )}
      </div>

      <div className="flex justify-end mt-8 border-t pt-8">
        <Link href={`/chat/${session.id}`}>
          <Button variant="secondary" className="shadow-sm px-8 h-12 text-md border border-gray-300 font-semibold">
            Ver Libreta e Historial de Chat
          </Button>
        </Link>
      </div>
    </div>
  )
}
