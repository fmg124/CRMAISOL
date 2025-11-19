
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, TrendingUp, Calendar, Home, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Inicio', href: '/', icon: Home },
    { name: 'Contactos', href: '/contactos', icon: Users },
    { name: 'Oportunidades', href: '/oportunidades', icon: TrendingUp },
    { name: 'Actividades', href: '/actividades', icon: Calendar },
  ];

  return (
    <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-7 w-7 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">CRM</span>
          </div>
          
          <nav className="flex gap-1">
            {navItems?.map((item) => {
              const Icon = item?.icon;
              const isActive = pathname === item?.href;
              
              return (
                <Link
                  key={item?.href}
                  href={item?.href ?? '#'}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  )}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item?.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
