
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const opportunities = await prisma?.opportunity?.findMany({
      include: {
        contact: {
          select: {
            nombre: true,
            correo: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(opportunities ?? []);
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    return NextResponse.json({ error: 'Error al obtener oportunidades' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request?.json();
    
    const opportunity = await prisma?.opportunity?.create({
      data: {
        titulo: body?.titulo ?? '',
        valor: body?.valor ?? 0,
        estado: body?.estado ?? 'nuevo',
        fechaCierre: body?.fechaCierre ? new Date(body?.fechaCierre) : null,
        contactId: body?.contactId ?? '',
      },
      include: {
        contact: {
          select: {
            nombre: true,
            correo: true,
          },
        },
      },
    });

    return NextResponse.json(opportunity);
  } catch (error) {
    console.error('Error creating opportunity:', error);
    return NextResponse.json({ error: 'Error al crear oportunidad' }, { status: 500 });
  }
}
