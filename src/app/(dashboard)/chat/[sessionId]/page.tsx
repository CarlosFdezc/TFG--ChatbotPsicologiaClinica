import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUserWithProfile } from "@/lib/auth/guards";
import { ChatWindow } from "@/components/chat/chat-window";

export const metadata = {
  title: "Entrevista Clínica - TFG",
};

export default async function ChatPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const current = await getCurrentUserWithProfile();
  if (!current) redirect("/login");

  const { sessionId } = await params;

  let session = null;
  try {
    session = await prisma.session.findUnique({
      where: { 
        id: sessionId,
        userId: current.user.id 
      },
      include: {
        messages: { orderBy: { createdAt: 'asc' } }
      }
    });
  } catch(e) {
    console.error("DB Error fetching session", e);
  }

  if (!session) return notFound();

  // Create an object safe for the client without exposing the actual diagnosis in blind mode.
  const isBlind = session.mode === 'blind';
  const isNotEvaluated = session.status !== 'evaluated';

  const sessionData = {
    id: session.id,
    mode: session.mode,
    difficulty: session.difficulty,
    resistance: session.resistance,
    actualDisorder: (isBlind && isNotEvaluated) ? null : session.actualDisorder,
    visibleDisorder: session.visibleDisorder,
    status: session.status,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    evaluatedAt: session.evaluatedAt,
    studentDiagnosis: session.studentDiagnosis,
    diagnosisCorrect: (isBlind && isNotEvaluated) ? null : session.diagnosisCorrect,
    studentJustification: session.studentJustification,
    notes: session.notes
  };

  return <ChatWindow session={sessionData} initialMessages={session.messages} />
}
