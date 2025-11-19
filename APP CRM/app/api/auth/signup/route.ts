
import { NextResponse } from 'next/server';

export async function POST() {
  // Para uso de una sola persona, no requiere signup
  return NextResponse.json({ message: 'CRM configurado para uso personal' }, { status: 200 });
}
