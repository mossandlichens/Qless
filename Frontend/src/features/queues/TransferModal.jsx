import { useEffect } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/form-field';
import { useForm } from '@/lib/form';
import { Share2Icon } from '../../design-system/icons';
import { useTerms } from '../../design-system';
import { useServices, useTransfer } from './queueApi';

// Refers a customer to another service (e.g. doctor → laboratory).
// They keep their place with priority in the new queue.
export default function TransferModal({ token, open, onClose }) {
  const terms = useTerms();
  const { data: services = [] } = useServices();
  const transfer = useTransfer();
  const choose = `Choose a ${terms.service.toLowerCase()}`;
  const form = useForm({
    initial: { serviceId: null, notes: '' },
    schema: z.object({ serviceId: z.string({ error: choose }).min(1, choose), notes: z.string().max(1000).optional() }),
  });
  const { setValues } = form;

  useEffect(() => {
    if (open) setValues({ serviceId: null, notes: token?.notes ?? '' });
  }, [open, token, setValues]);

  const options = services.filter((s) => s.id !== token?.serviceId);
  const items = Object.fromEntries(options.map((s) => [s.id, `${s.name} (${s.prefix})`]));

  const onSubmit = form.handleSubmit(({ serviceId, notes }) =>
    transfer.mutate({ id: token.id, serviceId, ...(notes ? { notes } : {}) }, { onSuccess: onClose }),
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent onClick={(e) => e.stopPropagation()}>
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{`Refer ${token?.displayCode ?? ''} to another ${terms.service.toLowerCase()}`}</DialogTitle>
            <DialogDescription>
              {token?.customerName} will get a new priority token in the selected {terms.service.toLowerCase()} and be notified.
            </DialogDescription>
          </DialogHeader>
          <FormField label={terms.service} required name="serviceId" error={form.errors.serviceId}>
            <Select items={items} value={form.values.serviceId} onValueChange={(v) => form.setValue('serviceId', v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={`Select ${terms.service.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {options.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {items[s.id]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Reason / instructions" name="notes" description={`${form.values.notes?.length ?? 0} / 1000`}>
            <Textarea rows={3} maxLength={1000} placeholder="e.g. Complete blood count and lipid panel" {...form.bind('notes')} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={transfer.isPending}>
              {transfer.isPending ? <Spinner data-icon="inline-start" /> : <Share2Icon aria-hidden data-icon="inline-start" />}
              Refer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
