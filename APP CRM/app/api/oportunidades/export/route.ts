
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

    const headers = ['Título', 'Contacto', 'Correo', 'Valor', 'Estado', 'Fecha Cierre'];
    const csvRows = [headers?.join(',')];

    opportunities?.forEach((opp) => {
      const row = [
        opp?.titulo ?? '',
        opp?.contact?.nombre ?? '',
        opp?.contact?.correo ?? '',
        opp?.valor?.toString() ?? '0',
        opp?.estado ?? '',
        opp?.fechaCierre ? new Date(opp?.fechaCierre)?.toISOString()?.split('T')?.[0] : '',
      ];
      csvRows?.push(row?.map((field) => `"${field}"`).join(','));
    });

    const csv = csvRows?.join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=oportunidades_${new Date()?.toISOString()?.split('T')?.[0]}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting opportunities:', error);
    return NextResponse.json({ error: 'Error al exportar oportunidades' }, { status: 500 });
  }
}
