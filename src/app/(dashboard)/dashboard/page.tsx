import { getCurrentUserWithProfile } from "@/lib/auth/guards";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlayCircle, CheckCircle2, Crosshair, Clock, Activity, AlertCircle, History } from "lucide-react";
import { Session } from "@prisma/client";
import { getModeLabel, getDifficultyLabel } from "@/lib/labels";

export const metadata = { title: "Dashboard | Entrenador Clínico" };

export default async function DashboardPage() {
  const current = await getCurrentUserWithProfile();
  if (!current) redirect("/login");

  let sessions: Session[] = [];
  try {
    sessions = await prisma.session.findMany({
      where: { userId: current.user.id },
      orderBy: { createdAt: 'desc' }
    });
  } catch(e) {
    console.error("No se pudo cargar la base de datos.", e);
  }

  // Key Metrics
  const totalCompletedSessions = sessions.filter(s => s.status === 'completed' || s.status === 'evaluated').length;
  
  const diagSessions = sessions.filter(s => s.mode === 'blind' && s.status === 'evaluated');
  const correctDiagnosisCount = diagSessions.filter(s => s.diagnosisCorrect === true).length;
  const diagnosisAccuracy = diagSessions.length > 0 ? Math.round((correctDiagnosisCount / diagSessions.length) * 100) : 0;

  const totalDuration = sessions
    .filter(s => (s.status === 'completed' || s.status === 'evaluated') && s.endedAt && s.startedAt)
    .reduce((acc, curr) => {
      const start = new Date(curr.startedAt).getTime();
      const end = new Date(curr.endedAt!).getTime();
      return acc + Math.max(0, Math.floor((end - start) / 1000));
    }, 0);
  const averageSessionDuration = totalCompletedSessions > 0 ? Math.round((totalDuration / totalCompletedSessions) / 60) : 0;

  const activeSessions = sessions.filter(s => s.status === 'active');
  const activeSessionsCount = activeSessions.length;
  const lastActiveSession = activeSessions.length > 0 ? activeSessions[0] : null;

  const trainingCount = sessions.filter(s => s.mode === 'training').length;
  const blindCount = sessions.filter(s => s.mode === 'blind').length;
  
  const recentSessions = sessions.slice(0, 5);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hola, {current.profile.fullName || "Estudiante"}</h1>
          <p className="text-muted-foreground mt-1">Aquí tienes el resumen de tu rendimiento clínico.</p>
        </div>
        <Link href="/new-session">
          <Button className="shadow-lg h-14 px-8 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:scale-105 active:scale-95 transition-all duration-200 text-white rounded-xl flex items-center justify-center gap-2 border-0">
            <PlayCircle className="h-6 w-6 animate-pulse" /> Nueva entrevista
          </Button>
        </Link>
      </div>

      {activeSessionsCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between shadow-sm">
          <div className="flex items-center text-amber-800 mb-4 sm:mb-0">
            <Activity className="h-6 w-6 mr-3 animate-pulse text-amber-600" />
            <div>
              <p className="font-semibold">Tienes {activeSessionsCount} sesión(es) en curso</p>
              <p className="text-sm opacity-90">Puedes retomar la entrevista donde la dejaste o realizar su evaluación.</p>
            </div>
          </div>
          {lastActiveSession && (
            <Link href={`/chat/${lastActiveSession.id}`}>
              <Button variant="outline" className="border-amber-300 text-amber-800 hover:bg-amber-100 bg-white">
                Continuar Última Sesión
              </Button>
            </Link>
          )}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm border-gray-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completadas</CardTitle>
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-800">{totalCompletedSessions}</div>
            <p className="text-xs text-muted-foreground mt-1 border-t pt-2">
               Entrenamientos: {trainingCount} | Ciegos: {blindCount}
            </p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm border-gray-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Precisión (Ciego)</CardTitle>
            <Crosshair className={`h-5 w-5 ${diagnosisAccuracy >= 70 ? 'text-green-500' : diagnosisAccuracy > 40 ? 'text-amber-500' : 'text-red-500'}`} />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-gray-800">{diagSessions.length > 0 ? `${diagnosisAccuracy}%` : '-'}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 border-t pt-2">
              Acudiste a {diagSessions.length} retos ciegos.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-gray-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">T. Medio por Entrevista</CardTitle>
            <Clock className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-800">{averageSessionDuration} <span className="text-lg">min</span></div>
            <p className="text-xs text-muted-foreground mt-1 border-t pt-2">
              Sobre {totalCompletedSessions} sesiones válidas.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-gray-200 bg-gray-50/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Actividad</CardTitle>
            <History className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-gray-800 truncate">
               {sessions.length > 0 ? new Date(sessions[0].createdAt).toLocaleDateString() : 'Sin actividad'}
            </div>
            <p className="text-xs text-muted-foreground mt-2 border-t pt-2">
              Último login clínico
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4 mt-8">
          <h2 className="text-xl font-bold text-gray-800">Actividad Reciente</h2>
          <Link href="/history">
             <Button variant="ghost" className="text-blue-600 hover:text-blue-800">Ver todo el historial</Button>
          </Link>
        </div>
        
        {recentSessions.length === 0 ? (
           <Card className="p-8 text-center border-dashed border-2">
             <AlertCircle className="mx-auto h-12 w-12 text-gray-300 mb-4" />
             <h3 className="text-lg font-medium text-gray-900">Aún no hay prácticas</h3>
             <p className="text-gray-500 mt-1 mb-4">Comienza una nueva sesión para ver tu progreso reflejado aquí.</p>
             <Link href="/new-session"><Button>Empezar ahora</Button></Link>
           </Card>
        ) : (
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div className="divide-y">
              {recentSessions.map((session) => {
                const isOngoing = session.status === 'active' || session.status === 'completed';
                return (
                  <div key={session.id} className="flex items-center justify-between p-5 hover:bg-gray-50 transition cursor-default">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-full ${session.mode === 'training' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                        {session.mode === 'training' ? <Activity size={20} /> : <Crosshair size={20} />}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          Modo {getModeLabel(session.mode)}
                        </p>
                        <div className="flex items-center text-xs text-gray-500 mt-1 space-x-2">
                          <span>{new Date(session.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{getDifficultyLabel(session.difficulty)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <Badge variant={session.status === 'evaluated' ? 'default' : session.status === 'active' ? 'secondary' : 'outline'} 
                             className={session.status === 'evaluated' ? 'bg-green-600 text-white' : session.status === 'active' ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-blue-100 text-blue-800'}>
                        {session.status === 'active' ? 'Activa' : session.status === 'completed' ? 'Cerrada' : 'Evaluada'}
                      </Badge>
                      
                      <Link href={isOngoing ? `/chat/${session.id}` : `/history/${session.id}`}>
                        <Button variant="outline" size="sm">
                          {isOngoing ? 'Retomar' : 'Ver detalle'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  )
}
