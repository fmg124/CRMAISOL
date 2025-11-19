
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

    const headers = ['Tipo', 'Título', 'Contacto', 'Correo', 'Fecha', 'Descripción'];
    const csvRows = [headers?.join(',')];

    activities?.forEach((activity) => {
      const row = [
        activity?.tipo ?? '',
        activity?.titulo ?? '',
        activity?.contact?.nombre ?? '',
        activity?.contact?.correo ?? '',
        activity?.fecha ? new Date(activity?.fecha)?.toISOString()?.split('T')?.[0] : '',
        activity?.descripcion ?? '',
      ];
      csvRows?.push(row?.map((field) => `"${field}"`).join(','));
    });

    const csv = csvRows?.join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=actividades_${new Date()?.toISOString()?.split('T')?.[0]}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting activities:', error);
    return NextResponse.json({ error: 'Error al exportar actividades' }, { status: 500 });
  }
}
