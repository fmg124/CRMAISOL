
'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Download, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { OpportunityDialog } from './opportunity-dialog';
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

type Opportunity = {
  id: string;
  titulo: string;
  valor: number;
  estado: string;
  fechaCierre?: Date | null;
  contactId: string;
  contact?: {
    nombre: string;
    correo: string;
  };
};

const estadoLabels: Record<string, string> = {
  nuevo: 'Nuevo',
  en_proceso: 'En Proceso',
  ganado: 'Ganado',
  perdido: 'Perdido',
};

const estadoColors: Record<string, string> = {
  nuevo: 'bg-blue-100 text-blue-700',
  en_proceso: 'bg-yellow-100 text-yellow-700',
  ganado: 'bg-green-100 text-green-700',
  perdido: 'bg-red-100 text-red-700',
};

export function OpportunitiesClient() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [filteredOpportunities, setFilteredOpportunities] = useState<Opportunity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOpportunities();
  }, []);

  useEffect(() => {
    filterOpportunities();
  }, [searchQuery, estadoFilter, opportunities]);

  async function fetchOpportunities() {
    try {
      const response = await fetch('/api/oportunidades');
      const data = await response?.json();
      setOpportunities(data ?? []);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    } finally {
      setLoading(false);
    }
  }

  function filterOpportunities() {
    let filtered = opportunities ?? [];

    if (searchQuery) {
      filtered = filtered?.filter((o) =>
        o?.titulo?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        o?.contact?.nombre?.toLowerCase()?.includes(searchQuery?.toLowerCase())
      );
    }

    if (estadoFilter && estadoFilter !== 'all') {
      filtered = filtered?.filter((o) => o?.estado === estadoFilter);
    }

    setFilteredOpportunities(filtered ?? []);
  }

  async function handleDelete() {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/oportunidades/${deleteId}`, {
        method: 'DELETE',
      });

      if (response?.ok) {
        fetchOpportunities();
        setDeleteId(null);
      }
    } catch (error) {
      console.error('Error deleting opportunity:', error);
    }
  }

  async function handleExport() {
    try {
      const response = await fetch('/api/oportunidades/export');
      const blob = await response?.blob();
      const url = window?.URL?.createObjectURL(blob);
      const a = document?.createElement('a');
      a.href = url;
      a.download = `oportunidades_${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
      document?.body?.appendChild(a);
      a?.click();
      window?.URL?.revokeObjectURL(url);
      document?.body?.removeChild(a);
    } catch (error) {
      console.error('Error exporting opportunities:', error);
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
          
          <Select value={estadoFilter} onValueChange={setEstadoFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="nuevo">Nuevo</SelectItem>
              <SelectItem value="en_proceso">En Proceso</SelectItem>
              <SelectItem value="ganado">Ganado</SelectItem>
              <SelectItem value="perdido">Perdido</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => { setEditingOpportunity(null); setIsDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Oportunidad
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
              <TableHead>Título</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha Cierre</TableHead>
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
            ) : filteredOpportunities?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No se encontraron oportunidades
                </TableCell>
              </TableRow>
            ) : (
              filteredOpportunities?.map((opp) => (
                <TableRow key={opp?.id}>
                  <TableCell className="font-medium">{opp?.titulo}</TableCell>
                  <TableCell>{opp?.contact?.nombre ?? '-'}</TableCell>
                  <TableCell>${opp?.valor?.toLocaleString()}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${estadoColors?.[opp?.estado] ?? ''}`}>
                      {estadoLabels?.[opp?.estado] ?? opp?.estado}
                    </span>
                  </TableCell>
                  <TableCell>
                    {opp?.fechaCierre ? new Date(opp?.fechaCierre)?.toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setEditingOpportunity(opp); setIsDialogOpen(true); }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(opp?.id ?? null)}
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

      <OpportunityDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        opportunity={editingOpportunity}
        onSuccess={() => {
          fetchOpportunities();
          setIsDialogOpen(false);
          setEditingOpportunity(null);
        }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar oportunidad?</AlertDialogTitle>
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
