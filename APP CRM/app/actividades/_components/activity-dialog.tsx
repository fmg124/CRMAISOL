
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Activity = {
  id: string;
  tipo: string;
  titulo: string;
  descripcion?: string | null;
  fecha: Date;
  contactId: string;
};

type ActivityDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activity: Activity | null;
  onSuccess: () => void;
};

type Contact = {
  id: string;
  nombre: string;
  correo: string;
};

export function ActivityDialog({ open, onOpenChange, activity, onSuccess }: ActivityDialogProps) {
  const [formData, setFormData] = useState({
    tipo: 'llamada',
    titulo: '',
    descripcion: '',
    fecha: '',
    contactId: '',
  });
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    if (open) {
      fetchContacts();
    }
  }, [open]);

  useEffect(() => {
    if (activity) {
      setFormData({
        tipo: activity?.tipo ?? 'llamada',
        titulo: activity?.titulo ?? '',
        descripcion: activity?.descripcion ?? '',
        fecha: activity?.fecha
          ? new Date(activity?.fecha)?.toISOString()?.split('T')?.[0] ?? ''
          : '',
        contactId: activity?.contactId ?? '',
      });
    } else {
      setFormData({
        tipo: 'llamada',
        titulo: '',
        descripcion: '',
        fecha: new Date()?.toISOString()?.split('T')?.[0] ?? '',
        contactId: '',
      });
    }
  }, [activity, open]);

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

    const url = activity ? `/api/actividades/${activity?.id}` : '/api/actividades';
    const method = activity ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: formData?.tipo,
          titulo: formData?.titulo,
          descripcion: formData?.descripcion || null,
          fecha: formData?.fecha,
          contactId: formData?.contactId,
        }),
      });

      if (response?.ok) {
        onSuccess?.();
      }
    } catch (error) {
      console.error('Error saving activity:', error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{activity ? 'Editar Actividad' : 'Nueva Actividad'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo *</Label>
            <Select
              value={formData?.tipo}
              onValueChange={(value) => setFormData({ ...formData, tipo: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="llamada">Llamada</SelectItem>
                <SelectItem value="correo">Correo</SelectItem>
                <SelectItem value="reunion">Reunión</SelectItem>
                <SelectItem value="tarea">Tarea</SelectItem>
              </SelectContent>
            </Select>
          </div>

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
            <Label htmlFor="fecha">Fecha *</Label>
            <Input
              id="fecha"
              type="date"
              required
              value={formData?.fecha}
              onChange={(e) => setFormData({ ...formData, fecha: e?.target?.value ?? '' })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              rows={3}
              value={formData?.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e?.target?.value ?? '' })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange?.(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {activity ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
