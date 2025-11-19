
'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Download, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ContactDialog } from './contact-dialog';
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

type Contact = {
  id: string;
  nombre: string;
  correo: string;
  telefono?: string | null;
  whatsapp?: string | null;
  empresa?: string | null;
  notas?: string | null;
  etiquetas?: string | null;
};

export function ContactsClient() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [empresaFilter, setEmpresaFilter] = useState('all');
  const [etiquetaFilter, setEtiquetaFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    filterContacts();
  }, [searchQuery, empresaFilter, etiquetaFilter, contacts]);

  async function fetchContacts() {
    try {
      const response = await fetch('/api/contactos');
      const data = await response.json();
      setContacts(data ?? []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  }

  function filterContacts() {
    let filtered = contacts ?? [];

    if (searchQuery) {
      filtered = filtered?.filter((c) =>
        c?.nombre?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
        c?.correo?.toLowerCase()?.includes(searchQuery?.toLowerCase())
      );
    }

    if (empresaFilter && empresaFilter !== 'all') {
      filtered = filtered?.filter((c) => c?.empresa === empresaFilter);
    }

    if (etiquetaFilter && etiquetaFilter !== 'all') {
      filtered = filtered?.filter((c) => 
        c?.etiquetas?.split(',')?.map(e => e?.trim())?.includes(etiquetaFilter)
      );
    }

    setFilteredContacts(filtered ?? []);
  }

  async function handleDelete() {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/contactos/${deleteId}`, {
        method: 'DELETE',
      });

      if (response?.ok) {
        fetchContacts();
        setDeleteId(null);
      }
    } catch (error) {
      console.error('Error deleting contact:', error);
    }
  }

  async function handleExport() {
    try {
      const response = await fetch('/api/contactos/export');
      const blob = await response?.blob();
      const url = window?.URL?.createObjectURL(blob);
      const a = document?.createElement('a');
      a.href = url;
      a.download = `contactos_${new Date()?.toISOString()?.split('T')?.[0]}.csv`;
      document?.body?.appendChild(a);
      a?.click();
      window?.URL?.revokeObjectURL(url);
      document?.body?.removeChild(a);
    } catch (error) {
      console.error('Error exporting contacts:', error);
    }
  }

  const empresas = Array.from(new Set(contacts?.map((c) => c?.empresa)?.filter(Boolean)));
  const allEtiquetas = Array.from(
    new Set(
      contacts
        ?.flatMap((c) => c?.etiquetas?.split(',')?.map((e) => e?.trim()))
        ?.filter(Boolean)
    )
  );

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por nombre o correo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e?.target?.value ?? '')}
              className="pl-10"
            />
          </div>
          
          <Select value={empresaFilter} onValueChange={setEmpresaFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Todas las empresas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las empresas</SelectItem>
              {empresas?.map((empresa) => (
                <SelectItem key={empresa} value={empresa ?? ''}>
                  {empresa}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={etiquetaFilter} onValueChange={setEtiquetaFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Todas las etiquetas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las etiquetas</SelectItem>
              {allEtiquetas?.map((etiqueta) => (
                <SelectItem key={etiqueta} value={etiqueta ?? ''}>
                  {etiqueta}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => { setEditingContact(null); setIsDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Contacto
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
              <TableHead>Nombre</TableHead>
              <TableHead>Correo</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Etiquetas</TableHead>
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
            ) : filteredContacts?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  No se encontraron contactos
                </TableCell>
              </TableRow>
            ) : (
              filteredContacts?.map((contact) => (
                <TableRow key={contact?.id}>
                  <TableCell className="font-medium">{contact?.nombre}</TableCell>
                  <TableCell>{contact?.correo}</TableCell>
                  <TableCell>{contact?.telefono ?? '-'}</TableCell>
                  <TableCell>{contact?.empresa ?? '-'}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {contact?.etiquetas?.split(',')?.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs"
                        >
                          {tag?.trim()}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setEditingContact(contact); setIsDialogOpen(true); }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(contact?.id ?? null)}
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

      <ContactDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        contact={editingContact}
        onSuccess={() => {
          fetchContacts();
          setIsDialogOpen(false);
          setEditingContact(null);
        }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar contacto?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminarán también todas las oportunidades y actividades asociadas.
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
