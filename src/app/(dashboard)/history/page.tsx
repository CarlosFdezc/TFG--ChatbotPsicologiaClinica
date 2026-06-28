import { getCurrentUserWithProfile } from "@/lib/auth/guards";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Session } from "@prisma/client";
import { getModeLabel, getDifficultyLabel, getResistanceLabel } from "@/lib/labels";

export const metadata = { title: "Historial | TFG Simulador" };

export default async function HistoryPage() {
  const current = await getCurrentUserWithProfile();
  if (!current) redirect("/login");

  let sessions: Session[] = [];
  try {
    sessions = await prisma.session.findMany({
      where: { userId: current.user.id },
      orderBy: { createdAt: 'desc' }
    });
  } catch(e) {
    console.warn("Base de datos sin inicializar. Saltando obtención de historial.", e);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Historial de Sesiones</h1>
        <p className="text-muted-foreground mt-2">Revisa todas tus interacciones pasadas y su validación médica.</p>
      </div>

      {sessions.length === 0 ? (
        <div className="p-12 border-2 border-dashed rounded-xl text-center bg-gray-50/50">
          <SearchX className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No hay sesiones grabadas</h3>
          <p className="text-gray-500 mt-1 mb-6">Aún no has participado en el simulador clínico.</p>
          <Link href="/new-session"><Button>Empezar Práctica</Button></Link>
        </div>
      ) : (
        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Modo</TableHead>
                <TableHead>Dificultad</TableHead>
                <TableHead>Resistencia</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acierto (Ciego)</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => {
                const isOngoing = session.status === 'active' || session.status === 'completed';
                return (
                  <TableRow key={session.id}>
                    <TableCell className="font-medium">{new Date(session.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={session.mode === 'training' ? 'text-blue-600 border-blue-200 bg-blue-50' : 'text-purple-600 border-purple-200 bg-purple-50'}>
                        {getModeLabel(session.mode)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-gray-600">{getDifficultyLabel(session.difficulty)}</TableCell>
                    <TableCell className="text-xs text-gray-600">{getResistanceLabel(session.resistance)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={session.status === 'active' ? 'bg-amber-100 text-amber-800' : session.status === 'completed' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}>
                        {session.status === 'active' ? 'Activa' : session.status === 'completed' ? 'Cerrada' : 'Evaluada'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {session.mode === 'blind' && session.status === 'evaluated' ? (
                         <span className={`font-bold ${session.diagnosisCorrect ? 'text-green-600' : 'text-red-500'}`}>
                           {session.diagnosisCorrect ? '✔ Acertado' : '✖ Fallado'}
                         </span>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={isOngoing ? `/chat/${session.id}` : `/history/${session.id}`}>
                        <Button variant="ghost" size="sm" className="text-blue-600 font-semibold">
                          {isOngoing ? 'Retomar' : 'Ver Detalle'}
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
