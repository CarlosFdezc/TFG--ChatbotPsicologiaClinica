import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { getCurrentUserWithProfile } from '@/lib/auth/guards';

const CompleteSchema = z.object({
  sessionId: z.string(),
});

export async function POST(req: Request) {
  try {
    const current = await getCurrentUserWithProfile();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = CompleteSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const { sessionId } = result.data;

    const session = await prisma.session.findUnique({
      where: { id: sessionId, userId: current.user.id }
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.status !== 'active') {
      return NextResponse.json({ error: "La sesión no está activa y no puede ser finalizada." }, { status: 400 });
    }

    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: 'completed',
        endedAt: new Date(),
      }
    });

    return NextResponse.json({ success: true, session: updatedSession });
  } catch (error: any) {
    console.error("Error finalizing session:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
