
import Link from 'next/link';
import { Users, TrendingUp, Calendar, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const modules = [
    {
      title: 'Contactos',
      description: 'Gestiona tu base de datos de clientes y prospectos',
      icon: Users,
      href: '/contactos',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Oportunidades',
      description: 'Administra tus oportunidades de venta y pipeline',
      icon: TrendingUp,
      href: '/oportunidades',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Actividades',
      description: 'Registra llamadas, reuniones y tareas',
      icon: Calendar,
      href: '/actividades',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-slate-900">CRM Profesional</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            Bienvenido a tu CRM
          </h2>
          <p className="text-lg text-slate-600">
            Gestiona eficientemente tus relaciones con clientes y oportunidades de negocio
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules?.map((module) => {
            const Icon = module?.icon;
            return (
              <Card key={module?.href} className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${module?.bgColor} flex items-center justify-center mb-4`}>
                    {Icon && <Icon className={`h-6 w-6 ${module?.color}`} />}
                  </div>
                  <CardTitle className="text-xl">{module?.title}</CardTitle>
                  <CardDescription className="text-base">
                    {module?.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={module?.href ?? '#'}>
                    <Button className="w-full">
                      Acceder
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
