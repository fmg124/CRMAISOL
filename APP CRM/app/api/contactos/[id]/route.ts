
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

    const contact = await prisma?.contact?.update({
      where: { id },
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
    console.error('Error updating contact:', error);
    return NextResponse.json({ error: 'Error al actualizar contacto' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params?.id;

    await prisma?.contact?.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting contact:', error);
    return NextResponse.json({ error: 'Error al eliminar contacto' }, { status: 500 });
  }
}
