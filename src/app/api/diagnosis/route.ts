import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { getCurrentUserWithProfile } from '@/lib/auth/guards';

const DiagnosisSchema = z.object({
  sessionId: z.string(),
  studentDiagnosis: z.enum(['depression', 'anxiety', 'tlp', 'subclinical']),
  studentJustification: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const current = await getCurrentUserWithProfile();
    if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const result = DiagnosisSchema.safeParse(body);
    if (!result.success) return NextResponse.json({ error: "Payload inválido", details: result.error.issues }, { status: 400 });

    const { sessionId, studentDiagnosis, studentJustification } = result.data;

    const session = await prisma.session.findUnique({
      where: { id: sessionId, userId: current.user.id }
    });

    if (!session) {
      return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
    }

    if (session.status === 'evaluated') {
      return NextResponse.json({ error: "La sesión ya ha sido evaluada anteriormente." }, { status: 400 });
    }

    if (session.status !== 'completed') {
      return NextResponse.json({ error: "La sesión debe estar en estado completed para poder evaluarse." }, { status: 400 });
    }

    const diagnosisCorrect = studentDiagnosis === session.actualDisorder;
    const evaluatedAt = new Date();

    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: 'evaluated',
        studentDiagnosis,
        studentJustification: studentJustification || null,
        diagnosisCorrect,
        evaluatedAt
      }
    });

    return NextResponse.json({ success: true, session: updatedSession });
  } catch(error: any) {
    console.error("Error evaluating diagnosis:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
