
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const activities = await prisma?.activity?.findMany({
      include: {
        contact: {
          select: {
            nombre: true,
            correo: true,
          },
        },
      },
      orderBy: { fecha: 'desc' },
    });

    return NextResponse.json(activities ?? []);
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json({ error: 'Error al obtener actividades' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request?.json();
    
    const activity = await prisma?.activity?.create({
      data: {
        tipo: body?.tipo ?? 'llamada',
        titulo: body?.titulo ?? '',
        descripcion: body?.descripcion || null,
        fecha: body?.fecha ? new Date(body?.fecha) : new Date(),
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

    return NextResponse.json(activity);
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json({ error: 'Error al crear actividad' }, { status: 500 });
  }
}
