
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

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

type ContactDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact: Contact | null;
  onSuccess: () => void;
};

export function ContactDialog({ open, onOpenChange, contact, onSuccess }: ContactDialogProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    whatsapp: '',
    empresa: '',
    notas: '',
    etiquetas: '',
  });

  useEffect(() => {
    if (contact) {
      setFormData({
        nombre: contact?.nombre ?? '',
        correo: contact?.correo ?? '',
        telefono: contact?.telefono ?? '',
        whatsapp: contact?.whatsapp ?? '',
        empresa: contact?.empresa ?? '',
        notas: contact?.notas ?? '',
        etiquetas: contact?.etiquetas ?? '',
      });
    } else {
      setFormData({
        nombre: '',
        correo: '',
        telefono: '',
        whatsapp: '',
        empresa: '',
        notas: '',
        etiquetas: '',
      });
    }
  }, [contact, open]);

  async function handleSubmit(e: React.FormEvent) {
    e?.preventDefault();

    const url = contact ? `/api/contactos/${contact?.id}` : '/api/contactos';
    const method = contact ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response?.ok) {
        onSuccess?.();
      }
    } catch (error) {
      console.error('Error saving contact:', error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contact ? 'Editar Contacto' : 'Nuevo Contacto'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                required
                value={formData?.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e?.target?.value ?? '' })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="correo">Correo *</Label>
              <Input
                id="correo"
                type="email"
                required
                value={formData?.correo}
                onChange={(e) => setFormData({ ...formData, correo: e?.target?.value ?? '' })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                value={formData?.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e?.target?.value ?? '' })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <Input
                id="whatsapp"
                value={formData?.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e?.target?.value ?? '' })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="empresa">Empresa</Label>
            <Input
              id="empresa"
              value={formData?.empresa}
              onChange={(e) => setFormData({ ...formData, empresa: e?.target?.value ?? '' })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="etiquetas">Etiquetas (separadas por comas)</Label>
            <Input
              id="etiquetas"
              placeholder="cliente, prospecto, vip"
              value={formData?.etiquetas}
              onChange={(e) => setFormData({ ...formData, etiquetas: e?.target?.value ?? '' })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notas">Notas</Label>
            <Textarea
              id="notas"
              rows={4}
              value={formData?.notas}
              onChange={(e) => setFormData({ ...formData, notas: e?.target?.value ?? '' })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange?.(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              {contact ? 'Actualizar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
