
'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Download, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ActivityDialog } from './activity-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type Activity = {
  id: string;
  tipo: string;
  titulo: string;
  descripcion?: string | null;
  fecha: Date;
  contactId: string;
  contact?: {
    nombre: string;
    correo: string;
  };
};

const tipoLabels: Record<string, string> = {
  llamada: 'Llamada',
  correo: 'Correo',
  reunion: 'Reunión',
  tarea: 'Tarea',
};

const tipoColors: Record<string, string> = {
  llamada: 'bg-blue-100 text-blue-700',
  correo: 'bg-purple-100 text-purple-700',
  reunion: 'bg-green-100 text-green-700',
  tarea: 'bg-orange-100 text-orange-700',
};

export function ActivitiesClient() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [tipoFilter, setTipoFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  useEffect(() => {
    filterActivities();
  }, [searchQuery, tipoFilter, activities]);

  async function fetchActivities() {
    try {
      const response = await fetch('/api/actividades');
      const data = await response?.json();
      setActivities(data ?? []);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  }

  function filterActivities() {
    let filtered = activities ?? [];

    if (searchQuery) {
      filtered = filtered?.filter((a) =>
        a?.titulo?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        a?.contact?.nombre?.toLowerCase()?.includes(searchQuery?.toLowerCase())
      );
    }

    if (tipoFilter && tipoFilter !== 'all') {
      filtered = filtered?.filter((a) => a?.tipo === tipoFilter);
    }

    setFilteredActivities(filtered ?? []);
  }

  async function handleDelete() {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/actividades/${deleteId}`, {
        method: 'DELETE',
      });

      if (response?.ok) {
        fetchActivities();
        setDeleteId(null);
      }
    } catch (error) {
      console.error('Error deleting activity:', error);
    }
  }

  async function handleExport() {
    try {
      const response = await fetch('/api/actividades/export');
      const blob = await response?.blob();
      const url = window?.URL?.createObjectURL(blob);
      const a = document?.createElement('a');
      a.href = url;
      a.download = `actividades_${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
      document?.body?.appendChild(a);
      a?.click();
      window?.URL?.revokeObjectURL(url);
      document?.body?.removeChild(a);
    } catch (error) {
      console.error('Error exporting activities:', error);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por título o contacto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
              className="pl-10"
            />
          </div>
          
          <Select value={tipoFilter} onValueChange={setTipoFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              <SelectItem value="llamada">Llamada</SelectItem>
              <SelectItem value="correo">Correo</SelectItem>
              <SelectItem value="reunion">Reunión</SelectItem>
              <SelectItem value="tarea">Tarea</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => { setEditingActivity(null); setIsDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Actividad
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tipo</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  Cargando...
                </TableCell>
              </TableRow>
            ) : filteredActivities?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No se encontraron actividades
                </TableCell>
              </TableRow>
            ) : (
              filteredActivities?.map((activity) => (
                <TableRow key={activity?.id}>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${tipoColors?.[activity?.tipo] ?? ''}`}>
                      {tipoLabels?.[activity?.tipo] ?? activity?.tipo}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">{activity?.titulo}</TableCell>
                  <TableCell>{activity?.contact?.nombre ?? '-'}</TableCell>
                  <TableCell>
                    {new Date(activity?.fecha)?.toLocaleDateString()}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {activity?.descripcion ?? '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setEditingActivity(activity); setIsDialogOpen(true); }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(activity?.id ?? null)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ActivityDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        activity={editingActivity}
        onSuccess={() => {
          fetchActivities();
          setIsDialogOpen(false);
          setEditingActivity(null);
        }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar actividad?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
