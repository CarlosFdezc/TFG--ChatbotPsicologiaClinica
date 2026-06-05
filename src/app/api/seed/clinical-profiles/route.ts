import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ 
    success: true, 
    message: "El sistema de trastornos clínicos está configurado estáticamente. No es necesario realizar siembras de perfiles." 
  }, { status: 200 });
}
