
import { Navigation } from '@/components/navigation';
import { ContactsClient } from './_components/contacts-client';

export default function ContactosPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Contactos</h1>
          <p className="text-slate-600 mt-1">Gestiona tu base de datos de clientes</p>
        </div>
        <ContactsClient />
      </main>
    </div>
  );
}
