
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request?.json();
    const id = params?.id;

    const activity = await prisma?.activity?.update({
      where: { id },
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
    console.error('Error updating activity:', error);
    return NextResponse.json({ error: 'Error al actualizar actividad' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params?.id;

    await prisma?.activity?.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting activity:', error);
    return NextResponse.json({ error: 'Error al eliminar actividad' }, { status: 500 });
  }
}
