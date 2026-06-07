import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { getCurrentUserWithProfile } from '@/lib/auth/guards';
import { sendMessageToFlowise } from '@/lib/flowise/client';

const ChatMessageSchema = z.object({
  sessionId: z.string(),
  content: z.string().min(1, "El mensaje no puede estar vacío")
});

export async function POST(req: Request) {
  try {
    const current = await getCurrentUserWithProfile();
    if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const result = ChatMessageSchema.safeParse(body);
    if (!result.success) return NextResponse.json({ error: "Payload inválido" }, { status: 400 });

    const { sessionId, content } = result.data;

    const session = await prisma.session.findUnique({
      where: { id: sessionId, userId: current.user.id }
    });

    if (!session || session.status !== 'active') {
      return NextResponse.json({ error: "La sesión no existe o ya ha sido completada." }, { status: 400 });
    }

    // Persistir Mensaje del Estudiante
    const studentMsg = await prisma.message.create({
      data: {
        sessionId,
        role: 'student',
        content
      }
    });

    // Llamada a la IA (Flowise)
    const aiResponse = await sendMessageToFlowise({
      sessionId: session.id,
      mode: session.mode as 'training' | 'blind',
      difficulty: session.difficulty as 'low' | 'medium' | 'high',
      resistance: session.resistance as 'low' | 'medium' | 'high',
      actualDisorder: session.actualDisorder as 'depression' | 'anxiety' | 'tlp' | 'subclinical',
      studentMessage: content
    });

    // Persistir Respuesta del Paciente (IA)
    const patientMsg = await prisma.message.create({
      data: {
        sessionId,
        role: 'patient',
        content: aiResponse.text
      }
    });

    return NextResponse.json({ success: true, messages: [studentMsg, patientMsg] });
  } catch(error: unknown) {
    const err = error as Error;
    console.error("Error interaccionando con el Chat:", err);
    return NextResponse.json({ error: err.message || "Internal Server Error" }, { status: 500 });
  }
}
