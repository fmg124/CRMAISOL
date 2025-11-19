
import { NextResponse } from 'next/server';

export async function GET() {
  // Para uso de una sola persona, siempre hay sesión
  return NextResponse.json({ 
    user: { 
      name: 'Usuario',
      email: 'usuario@crm.local'
    }
  }, { status: 200 });
}
