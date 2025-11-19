
import { Navigation } from '@/components/navigation';
import { ActivitiesClient } from './_components/activities-client';

export default function ActividadesPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Actividades</h1>
          <p className="text-slate-600 mt-1">Registra tus interacciones con clientes</p>
        </div>
        <ActivitiesClient />
      </main>
    </div>
  );
}
