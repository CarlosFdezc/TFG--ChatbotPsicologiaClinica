import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUserWithProfile } from '@/lib/auth/guards';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const current = await getCurrentUserWithProfile();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;

    const session = await prisma.session.findUnique({
      where: { id: sessionId, userId: current.user.id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Mask actualDisorder and diagnosisCorrect if blind and not yet evaluated to prevent cheating in developer tools
    const isBlind = session.mode === 'blind';
    const isNotEvaluated = session.status !== 'evaluated';
    
    const safeSession = {
      ...session,
      actualDisorder: (isBlind && isNotEvaluated) ? null : session.actualDisorder,
      diagnosisCorrect: (isBlind && isNotEvaluated) ? null : session.diagnosisCorrect,
    };

    return NextResponse.json({ session: safeSession });
  } catch (error: any) {
    console.error("Error fetching session details:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
