import { useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';
import { FormField } from '@/components/form-field';
import { useConfirm } from '@/components/confirm';
import { useForm } from '@/lib/form';
import { PencilIcon, PlusIcon } from '../../design-system/icons';
import { EmptyState, PageHeader, ToneTag, UserAvatar, useTerms } from '../../design-system';
import { useServices } from '../queues/queueApi';
import { useSaveService } from './adminApi';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter a name'),
  description: z.string().max(500).optional().or(z.literal('')),
  prefix: z.string().regex(/^[A-Za-z]{1,3}$/, '1–3 letters'),
  avgServiceMinutes: z.coerce.number({ message: 'Required' }).int().min(1, 'Required').max(240),
});

function ServiceForm({ service, onClose }) {
  const terms = useTerms();
  const save = useSaveService();
  const isNew = !service?.id;
  const form = useForm({
    schema,
    initial: {
      name: service?.name ?? '',
      description: service?.description ?? '',
      prefix: service?.prefix ?? '',
      avgServiceMinutes: service?.avgServiceMinutes ?? 10,
    },
  });
  const { bind, errors, values } = form;

  const onValid = (data) => save.mutate({ id: service?.id, ...data, prefix: data.prefix.toUpperCase() }, { onSuccess: onClose });

  return (
    <form onSubmit={form.handleSubmit(onValid)} noValidate className="flex min-h-0 flex-1 flex-col">
      <SheetHeader>
        <SheetTitle>{isNew ? `New ${terms.service.toLowerCase()}` : `Edit ${service.name}`}</SheetTitle>
      </SheetHeader>
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        <FormField label="Name" required name="name" error={errors.name}>
          <Input {...bind('name')} placeholder={`e.g. ${terms.service === 'Department' ? 'Radiology' : 'Express service'}`} />
        </FormField>
        <FormField label="Description" name="description" error={errors.description} description={`${values.description.length} / 500`}>
          <Textarea {...bind('description')} rows={3} maxLength={500} placeholder={`What ${terms.customers.toLowerCase()} come here for`} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Token prefix" required name="prefix" error={errors.prefix} description="Shown before the number, e.g. RD-014">
            <Input {...bind('prefix')} onChange={(e) => form.setValue('prefix', e.target.value.toUpperCase())} maxLength={3} placeholder="RD" />
          </FormField>
          <FormField
            label="Avg. time per visit"
            required
            name="avgServiceMinutes"
            error={errors.avgServiceMinutes}
            description="In minutes. Used to estimate waiting times"
          >
            <Input {...bind('avgServiceMinutes')} type="number" inputMode="numeric" min={1} max={240} />
          </FormField>
        </div>
      </div>
      <SheetFooter className="flex-row justify-end border-t bg-muted/50">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {isNew ? 'Create' : 'Save changes'}
        </Button>
      </SheetFooter>
    </form>
  );
}

export default function ServicesPage() {
  const terms = useTerms();
  const confirm = useConfirm();
  const { data = [], isLoading } = useServices();
  const save = useSaveService();
  const [editing, setEditing] = useState(null);

  const toggle = async (s) => {
    if (!s.isActive) return save.mutate({ id: s.id, isActive: true });
    const ok = await confirm({
      title: `Deactivate ${s.name}?`,
      description: `New tokens can't be issued for it. Existing history is kept and you can reactivate it any time.`,
      confirmLabel: 'Deactivate',
      destructive: true,
    });
    if (ok) save.mutate({ id: s.id, isActive: false });
  };

  return (
    <>
      <PageHeader
        title={terms.services}
        subtitle={`Each ${terms.service.toLowerCase()} runs its own queue with its own token prefix.`}
        extra={
          <Button onClick={() => setEditing({})}>
            <PlusIcon aria-hidden data-icon="inline-start" />
            Add {terms.service.toLowerCase()}
          </Button>
        }
      />
      <Card className="py-0">
        {isLoading ? (
          <div className="grid gap-2 p-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : !data.length ? (
          <EmptyState className="m-4" title={`No ${terms.services.toLowerCase()} yet`} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{terms.service}</TableHead>
                <TableHead>Prefix</TableHead>
                <TableHead className="hidden sm:table-cell">Avg. time</TableHead>
                <TableHead className="hidden md:table-cell">{terms.providers}</TableHead>
                <TableHead className="hidden lg:table-cell">Tokens issued</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="pr-4">
                  <span className="qless-sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="max-w-96 pl-4 whitespace-normal">
                    <div className="font-medium">{s.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{s.description}</div>
                  </TableCell>
                  <TableCell>
                    <ToneTag variant="outline">{s.prefix}</ToneTag>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{s.avgServiceMinutes} min</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {s.providers.length ? (
                      <Tooltip>
                        <TooltipTrigger render={<span className="inline-flex" tabIndex={0} />}>
                          <AvatarGroup>
                            {s.providers.slice(0, 4).map((p) => (
                              <UserAvatar key={p.id} name={p.name} size="sm" />
                            ))}
                            {s.providers.length > 4 && <AvatarGroupCount>+{s.providers.length - 4}</AvatarGroupCount>}
                          </AvatarGroup>
                        </TooltipTrigger>
                        <TooltipContent>{s.providers.map((p) => p.name).join(', ')}</TooltipContent>
                      </Tooltip>
                    ) : (
                      <span className="text-destructive">None assigned</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden tabular-nums lg:table-cell">{s._count?.tokens}</TableCell>
                  <TableCell>
                    <Switch checked={s.isActive} onCheckedChange={() => toggle(s)} aria-label={`Toggle ${s.name}`} />
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button variant="ghost" onClick={() => setEditing(s)}>
                      <PencilIcon aria-hidden data-icon="inline-start" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-md">
          {editing && <ServiceForm key={editing.id ?? 'new'} service={editing} onClose={() => setEditing(null)} />}
        </SheetContent>
      </Sheet>
    </>
  );
}
