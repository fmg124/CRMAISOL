
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const contacts = await prisma?.contact?.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(contacts ?? []);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json({ error: 'Error al obtener contactos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request?.json();
    
    const contact = await prisma?.contact?.create({
      data: {
        nombre: body?.nombre ?? '',
        correo: body?.correo ?? '',
        telefono: body?.telefono || null,
        whatsapp: body?.whatsapp || null,
        empresa: body?.empresa || null,
        notas: body?.notas || null,
        etiquetas: body?.etiquetas || null,
      },
    });

    return NextResponse.json(contact);
  } catch (error) {
    console.error('Error creating contact:', error);
    return NextResponse.json({ error: 'Error al crear contacto' }, { status: 500 });
  }
}
