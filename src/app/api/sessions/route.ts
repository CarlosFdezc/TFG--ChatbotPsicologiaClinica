import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { getCurrentUserWithProfile } from '@/lib/auth/guards';

const SessionInputSchema = z.object({
  mode: z.enum(['training', 'blind']),
  difficulty: z.enum(['low', 'medium', 'high']),
  resistance: z.enum(['low', 'medium', 'high']),
  selectedDisorder: z.enum(['depression', 'anxiety', 'tlp', 'subclinical']).optional(),
});

export async function POST(req: Request) {
  try {
    const current = await getCurrentUserWithProfile();
    
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = SessionInputSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid payload", details: result.error.issues }, { status: 400 });
    }

    const { mode, difficulty, resistance, selectedDisorder } = result.data;

    let actualDisorder: 'depression' | 'anxiety' | 'tlp' | 'subclinical';
    let visibleDisorder: 'depression' | 'anxiety' | 'tlp' | 'subclinical' | null = null;

    if (mode === 'training') {
      if (!selectedDisorder) {
        return NextResponse.json({ error: "Debe seleccionar un trastorno para el modo entrenamiento" }, { status: 400 });
      }
      actualDisorder = selectedDisorder;
      visibleDisorder = selectedDisorder;
    } else {
      // mode === 'blind'
      const disorders: Array<'depression' | 'anxiety' | 'tlp' | 'subclinical'> = ['depression', 'anxiety', 'tlp', 'subclinical'];
      actualDisorder = disorders[Math.floor(Math.random() * disorders.length)];
      visibleDisorder = null;
    }

    // Create session in Database
    const session = await prisma.session.create({
      data: {
        userId: current.user.id,
        mode,
        difficulty,
        resistance,
        actualDisorder,
        visibleDisorder,
        status: 'active',
        startedAt: new Date(),
        studentDiagnosis: null,
        diagnosisCorrect: null,
        studentJustification: null,
      }
    });

    return NextResponse.json({ sessionId: session.id }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating session:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
