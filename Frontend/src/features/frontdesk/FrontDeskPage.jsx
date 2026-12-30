import { useState } from 'react';
import { useSelector } from 'react-redux';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { FormField } from '@/components/form-field';
import { useForm } from '@/lib/form';
import { IdCardIcon, MonitorIcon, PhoneIcon, PlusIcon, UserIcon } from '../../design-system/icons';
import { EmptyState, HowItWorks, PageHeader, formatMinutes, useTerms } from '../../design-system';
import { useOverview, useWalkIn } from '../queues/queueApi';
import ServiceQueueCard from './ServiceQueueCard';
import TicketModal from './TicketModal';

// An Input with a leading icon. Takes the props FormField passes (id, aria-*).
function IconInput({ icon: Icon, ...props }) {
  return (
    <div className="relative">
      <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input className="pl-8" {...props} />
    </div>
  );
}

const INITIAL = { serviceId: null, customerName: '', customerPhone: '', priority: false };

// Walk-in form in a sheet, opened from the page header.
function WalkInSheet({ open, onClose, services, onIssued }) {
  const terms = useTerms();
  const walkIn = useWalkIn();
  const schema = z.object({
    serviceId: z.string({ error: `Choose a ${terms.service.toLowerCase()}` }).min(1, `Choose a ${terms.service.toLowerCase()}`),
    customerName: z.string().trim().min(2, 'Enter a name'),
    customerPhone: z.string().trim().optional(),
    priority: z.boolean(),
  });
  const form = useForm({ initial: INITIAL, schema });

  const onSubmit = form.handleSubmit(({ customerPhone, ...values }) =>
    walkIn.mutate(
      { ...values, ...(customerPhone ? { customerPhone } : {}) },
      {
        onSuccess: (token) => {
          form.reset();
          onIssued(token);
        },
      },
    ),
  );

  const items = Object.fromEntries(services.map((s) => [s.id, s.name]));

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Issue walk-in token</SheetTitle>
        </SheetHeader>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4">
            <FormField label={terms.service} required name="serviceId" error={form.errors.serviceId}>
              <Select items={items} value={form.values.serviceId} onValueChange={(v) => form.setValue('serviceId', v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={`Select ${terms.service.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      <span className="flex-1">{s.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {s.waitingCount} waiting · {formatMinutes(s.estimatedWaitMinutes)}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label={`${terms.customer} name`} required name="customerName" error={form.errors.customerName}>
              <IconInput icon={UserIcon} placeholder="Full name" autoComplete="off" {...form.bind('customerName')} />
            </FormField>
            <FormField label="Phone number" name="customerPhone">
              <IconInput icon={PhoneIcon} placeholder="+1 (555) 123-4567" autoComplete="off" {...form.bind('customerPhone')} />
            </FormField>
            <label className="flex items-center gap-3">
              <Switch checked={form.values.priority} onCheckedChange={(v) => form.setValue('priority', v)} aria-label="Priority" />
              <span>
                <span className="block font-medium">Priority</span>
                <span className="block text-xs text-muted-foreground">Serve first: seniors, pregnancy, emergencies</span>
              </span>
            </label>
          </div>
          <SheetFooter className="flex-row justify-end border-t bg-muted/50">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={walkIn.isPending}>
              {walkIn.isPending ? <Spinner data-icon="inline-start" /> : <IdCardIcon aria-hidden data-icon="inline-start" />}
              Issue token
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export default function FrontDeskPage() {
  const terms = useTerms();
  const orgId = useSelector((s) => s.auth.user?.organizationId);
  const { data: services, isLoading } = useOverview();
  const [issued, setIssued] = useState(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const sum = (k) => (services ?? []).reduce((s, x) => s + (typeof k === 'function' ? k(x) : x[k]), 0);

  return (
    <>
      <PageHeader
        title="Front desk"
        subtitle={
          isLoading
            ? `Give walk-in ${terms.customers.toLowerCase()} a token and keep queues moving.`
            : `${sum('waitingCount')} people waiting · ${sum((s) => s.nowServing.length)} being served right now`
        }
        extra={
          <>
            <Button onClick={() => setWalkInOpen(true)}>
              <PlusIcon aria-hidden data-icon="inline-start" />
              Issue walk-in token
            </Button>
            <Button variant="outline" onClick={() => window.open(`${import.meta.env.BASE_URL}display/${orgId}`, '_blank', 'noopener')}>
              <MonitorIcon aria-hidden data-icon="inline-start" />
              Open display screen
            </Button>
          </>
        }
      />

      <HowItWorks
        id="front-desk"
        steps={[
          { title: `Choose a ${terms.service.toLowerCase()}`, text: `Pick where the ${terms.customer.toLowerCase()} needs to go.` },
          { title: 'Type their name', text: 'Add a phone number if you have it.' },
          { title: 'Hand over the ticket', text: 'Print it or read out the number. They wait to be called.' },
        ]}
      />

      {isLoading ? (
        <Card>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ) : services.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((s) => (
            <ServiceQueueCard key={s.id} service={s} />
          ))}
        </div>
      ) : (
        <EmptyState title={`No active ${terms.services.toLowerCase()}`} description="An administrator can add them under Management." />
      )}

      <WalkInSheet
        open={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        services={services ?? []}
        onIssued={(token) => {
          setWalkInOpen(false);
          setIssued(token);
        }}
      />
      <TicketModal token={issued} onClose={() => setIssued(null)} />
    </>
  );
}
