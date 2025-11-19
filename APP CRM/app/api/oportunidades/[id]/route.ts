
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

    const opportunity = await prisma?.opportunity?.update({
      where: { id },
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
    console.error('Error updating opportunity:', error);
    return NextResponse.json({ error: 'Error al actualizar oportunidad' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params?.id;

    await prisma?.opportunity?.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting opportunity:', error);
    return NextResponse.json({ error: 'Error al eliminar oportunidad' }, { status: 500 });
  }
}
