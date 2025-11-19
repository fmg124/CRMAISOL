
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Opportunity = {
  id: string;
  titulo: string;
  valor: number;
  estado: string;
  fechaCierre?: Date | null;
  contactId: string;
};

type OpportunityDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  opportunity: Opportunity | null;
  onSuccess: () => void;
};

type Contact = {
  id: string;
  nombre: string;
  correo: string;
};

export function OpportunityDialog({ open, onOpenChange, opportunity, onSuccess }: OpportunityDialogProps) {
  const [formData, setFormData] = useState({
    titulo: '',
    valor: '',
    estado: 'nuevo',
    fechaCierre: '',
    contactId: '',
  });
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    if (open) {
      fetchContacts();
    }
  }, [open]);

  useEffect(() => {
    if (opportunity) {
      setFormData({
        titulo: opportunity?.titulo ?? '',
        valor: opportunity?.valor?.toString() ?? '',
        estado: opportunity?.estado ?? 'nuevo',
        fechaCierre: opportunity?.fechaCierre
          ? new Date(opportunity?.fechaCierre)?.toISOString()?.split('T')?.[0] ?? ''
          : '',
        contactId: opportunity?.contactId ?? '',
      });
    } else {
      setFormData({
        titulo: '',
        valor: '',
        estado: 'nuevo',
        fechaCierre: '',
        contactId: '',
      });
    }
  }, [opportunity, open]);

  async function fetchContacts() {
    try {
      const response = await fetch('/api/contactos');
      const data = await response?.json();
      setContacts(data ?? []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e?.preventDefault();

    const url = opportunity ? `/api/oportunidades/${opportunity?.id}` : '/api/oportunidades';
    const method = opportunity ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: formData?.titulo,
          valor: parseFloat(formData?.valor) || 0,
          estado: formData?.estado,
          fechaCierre: formData?.fechaCierre || null,
          contactId: formData?.contactId,
        }),
      });

      if (response?.ok) {
        onSuccess?.();
      }
    } catch (error) {
      console.error('Error saving opportunity:', error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{opportunity ? 'Editar Oportunidad' : 'Nueva Oportunidad'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              required
              value={formData?.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e?.target?.value ?? '' })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactId">Contacto *</Label>
            <Select
              value={formData?.contactId || 'none'}
              onValueChange={(value) => setFormData({ ...formData, contactId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un contacto" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" disabled>Selecciona un contacto</SelectItem>
                {contacts?.map((contact) => (
                  <SelectItem key={contact?.id} value={contact?.id ?? ''}>
                    {contact?.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="valor">Valor *</Label>
            <Input
              id="valor"
              type="number"
              step="0.01"
              required
              value={formData?.valor}
              onChange={(e) => setFormData({ ...formData, valor: e?.target?.value ?? '' })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="estado">Estado *</Label>
            <Select
              value={formData?.estado}
              onValueChange={(value) => setFormData({ ...formData, estado: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nuevo">Nuevo</SelectItem>
                <SelectItem value="en_proceso">En Proceso</SelectItem>
                <SelectItem value="ganado">Ganado</SelectItem>
                <SelectItem value="perdido">Perdido</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fechaCierre">Fecha Estimada de Cierre</Label>
            <Input
              id="fechaCierre"
              type="date"
              value={formData?.fechaCierre}
              onChange={(e) => setFormData({ ...formData, fechaCierre: e?.target?.value ?? '' })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange?.(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {opportunity ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
