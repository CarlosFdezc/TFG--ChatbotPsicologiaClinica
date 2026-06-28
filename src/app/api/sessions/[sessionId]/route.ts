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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const current = await getCurrentUserWithProfile();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;
    if (!sessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    const body = await req.json();
    const { notes } = body;

    const updateData: { notes?: string } = {};
    if (typeof notes === 'string') {
      updateData.notes = notes;
    }

    // Verify session belongs to user
    const existingSession = await prisma.session.findUnique({
      where: { id: sessionId, userId: current.user.id }
    });

    if (!existingSession) {
      return NextResponse.json({ error: "Session not found or access denied" }, { status: 404 });
    }

    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: updateData
    });

    return NextResponse.json({ session: updatedSession });
  } catch (error: any) {
    console.error("Error updating session notes:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
