
import { NextResponse } from 'next/server';

export async function POST() {
  // Para uso de una sola persona, no requiere login
  return NextResponse.json({ 
    success: true,
    message: 'CRM configurado para uso personal - acceso directo'
  }, { status: 200 });
}
