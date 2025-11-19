
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const contacts = await prisma?.contact?.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const headers = ['Nombre', 'Correo', 'Teléfono', 'WhatsApp', 'Empresa', 'Etiquetas', 'Notas'];
    const csvRows = [headers?.join(',')];

    contacts?.forEach((contact) => {
      const row = [
        contact?.nombre ?? '',
        contact?.correo ?? '',
        contact?.telefono ?? '',
        contact?.whatsapp ?? '',
        contact?.empresa ?? '',
        contact?.etiquetas ?? '',
        contact?.notas ?? '',
      ];
      csvRows?.push(row?.map((field) => `"${field}"`).join(','));
    });

    const csv = csvRows?.join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=contactos_${new Date()?.toISOString()?.split('T')?.[0]}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting contacts:', error);
    return NextResponse.json({ error: 'Error al exportar contactos' }, { status: 500 });
  }
}
