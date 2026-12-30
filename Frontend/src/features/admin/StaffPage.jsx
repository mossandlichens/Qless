import { useState } from 'react';
import { useSelector } from 'react-redux';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet, FieldTitle, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FormField } from '@/components/form-field';
import { useConfirm } from '@/components/confirm';
import { useForm } from '@/lib/form';
import { PencilIcon, PlusIcon, SearchIcon, ShieldCheckIcon, UsersIcon, ZapIcon } from '../../design-system/icons';
import { EmptyState, PageHeader, PersonCell, RoleTag, SectionTabs, timeAgo, useTerms } from '../../design-system';
import { selectUser } from '../auth/authSlice';
import { useServices } from '../queues/queueApi';
import { useSaveStaff, useStaff } from './adminApi';
import AccessMatrix from './AccessMatrix';

const generatePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const pick = (s) => s[Math.floor(Math.random() * s.length)];
  return Array.from({ length: 8 }, () => pick(chars)).join('') + pick(digits) + pick(digits);
};

// Same rules as the sign-up form and the server.
const password = z
  .string()
  .min(1, 'Choose a password')
  .min(8, 'At least 8 characters')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');

const makeSchema = (isNew, serviceLabel) =>
  z
    .object({
      name: z.string().trim().min(2, 'Enter a name'),
      email: z.email('Enter a valid email'),
      phone: z.string().optional(),
      role: z.enum(['RECEPTIONIST', 'PROVIDER', 'ADMIN']),
      serviceId: z.string().nullish(),
      title: z.string().optional(),
      room: z.string().optional(),
      password: isNew ? password : z.string().optional(),
    })
    .refine((v) => v.role !== 'PROVIDER' || v.serviceId, { path: ['serviceId'], message: `Assign a ${serviceLabel}` });

function StaffForm({ member, onClose }) {
  const terms = useTerms();
  const { data: services = [] } = useServices();
  const save = useSaveStaff();
  const isNew = !member?.id;
  const form = useForm({
    schema: makeSchema(isNew, terms.service.toLowerCase()),
    initial: {
      name: member?.name ?? '',
      email: member?.email ?? '',
      phone: member?.phone ?? '',
      role: member?.role ?? 'RECEPTIONIST',
      serviceId: member?.service?.id ?? null,
      title: member?.title ?? '',
      room: member?.room ?? '',
      password: isNew ? generatePassword() : '',
    },
  });
  const { bind, errors, values, setValue } = form;

  const onValid = ({ serviceId, password: pw, ...data }) =>
    save.mutate(
      { id: member?.id, ...data, ...(isNew && { password: pw }), serviceId: data.role === 'PROVIDER' ? serviceId : null },
      { onSuccess: onClose },
    );

  const roles = [
    { value: 'RECEPTIONIST', title: 'Front desk', description: 'Issues walk-in tokens and manages every queue.' },
    { value: 'PROVIDER', title: terms.provider, description: `Serves ${terms.customers.toLowerCase()} in one assigned ${terms.service.toLowerCase()}.` },
    { value: 'ADMIN', title: 'Administrator', description: 'Full access, including staff, settings and analytics.' },
  ];
  const serviceItems = services.map((s) => ({ value: s.id, label: s.name }));

  return (
    <form onSubmit={form.handleSubmit(onValid)} noValidate className="flex min-h-0 flex-1 flex-col">
      <SheetHeader>
        <SheetTitle>{isNew ? 'Add staff member' : `Edit ${member.name}`}</SheetTitle>
      </SheetHeader>
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        <FormField label="Full name" required name="name" error={errors.name}>
          <Input {...bind('name')} placeholder="Jordan Avery" autoComplete="off" />
        </FormField>
        <FormField label="Work email" required name="email" error={errors.email}>
          <Input {...bind('email')} type="email" placeholder="name@organization.com" disabled={!isNew} autoComplete="off" />
        </FormField>
        <FormField label="Phone" name="phone">
          <Input {...bind('phone')} type="tel" placeholder="+1 (555) 123-4567" />
        </FormField>

        <FieldSet>
          <FieldLegend variant="label">
            <span aria-hidden className="mr-1 text-destructive">
              *
            </span>
            Role &amp; access
          </FieldLegend>
          <RadioGroup value={values.role} onValueChange={(v) => setValue('role', v)} aria-label="Role & access">
            {roles.map((r) => (
              <FieldLabel key={r.value} htmlFor={`role-${r.value}`}>
                <Field orientation="horizontal">
                  <RadioGroupItem value={r.value} id={`role-${r.value}`} />
                  <FieldContent>
                    <FieldTitle>{r.title}</FieldTitle>
                    <FieldDescription>{r.description}</FieldDescription>
                  </FieldContent>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
        </FieldSet>

        {values.role === 'PROVIDER' && (
          <Select items={serviceItems} value={values.serviceId} onValueChange={(v) => setValue('serviceId', v)}>
            <FormField label={`Assigned ${terms.service.toLowerCase()}`} required name="serviceId" error={errors.serviceId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={`Select ${terms.service.toLowerCase()}`} />
              </SelectTrigger>
            </FormField>
            <SelectContent>
              {serviceItems.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Job title" name="title">
            <Input {...bind('title')} placeholder={values.role === 'PROVIDER' ? 'e.g. Cardiologist' : 'e.g. Front Desk Coordinator'} />
          </FormField>
          <FormField label={terms.room} name="room" description={`Shown to ${terms.customers.toLowerCase()} when they are called`}>
            <Input {...bind('room')} placeholder={`${terms.room} 1`} />
          </FormField>
        </div>

        {isNew && (
          <FormField
            label="Temporary password"
            required
            name="password"
            error={errors.password}
            description="Share it securely. They can change it from their profile."
          >
            <Input {...bind('password')} autoComplete="new-password" />
          </FormField>
        )}
        {isNew && (
          <Button type="button" variant="outline" size="sm" className="-mt-3 self-start" onClick={() => setValue('password', generatePassword())}>
            <ZapIcon aria-hidden data-icon="inline-start" />
            Generate
          </Button>
        )}
        {errors.role && <FieldError>{errors.role}</FieldError>}
      </div>
      <SheetFooter className="flex-row justify-end border-t bg-muted/50">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {isNew ? 'Create account' : 'Save changes'}
        </Button>
      </SheetFooter>
    </form>
  );
}

export default function StaffPage() {
  const terms = useTerms();
  const me = useSelector(selectUser);
  const confirm = useConfirm();
  const [role, setRole] = useState('ALL');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const { data = [], isLoading } = useStaff({ role: role === 'ALL' ? undefined : role, q: q || undefined });
  const save = useSaveStaff();

  const toggleActive = async (m) => {
    const ok = await confirm({
      title: m.isActive ? `Disable ${m.name}?` : `Enable ${m.name}?`,
      description: m.isActive ? 'They will be signed out immediately and cannot sign in until re-enabled.' : 'They will be able to sign in again.',
      confirmLabel: m.isActive ? 'Disable' : 'Enable',
      destructive: m.isActive,
    });
    if (ok) save.mutate({ id: m.id, isActive: !m.isActive });
  };

  const people = (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-center gap-3 p-3">
        <Tabs value={role} onValueChange={setRole}>
          <TabsList aria-label="Filter by role">
            <TabsTrigger value="ALL">All</TabsTrigger>
            <TabsTrigger value="ADMIN">Admins</TabsTrigger>
            <TabsTrigger value="RECEPTIONIST">Front desk</TabsTrigger>
            <TabsTrigger value="PROVIDER">{terms.providers}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search staff" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} className="pl-8" />
        </div>
      </div>
      {isLoading ? (
        <div className="grid gap-2 p-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : !data.length ? (
        <EmptyState className="m-3" title="No staff found" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Name</TableHead>
              <TableHead className="hidden sm:table-cell">Role</TableHead>
              <TableHead className="hidden md:table-cell">Assignment</TableHead>
              <TableHead className="hidden xl:table-cell">Phone</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="hidden lg:table-cell">Last sign-in</TableHead>
              <TableHead className="pr-4">
                <span className="qless-sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="max-w-56 pl-4">
                  <PersonCell name={m.name} subtitle={m.email} />
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <RoleTag role={m.role} />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <div>{m.service?.name ?? m.title ?? '—'}</div>
                  {m.room && <div className="text-xs text-muted-foreground">{m.room}</div>}
                </TableCell>
                <TableCell className="hidden xl:table-cell">{m.phone ?? '—'}</TableCell>
                <TableCell>
                  {/* Same on/off switch as Departments. You can't switch yourself off. */}
                  {m.id === me.id ? (
                    <Tooltip>
                      <TooltipTrigger render={<span className="inline-flex" tabIndex={0} />}>
                        <Switch checked={m.isActive} disabled aria-label={`Active: ${m.name}`} />
                      </TooltipTrigger>
                      <TooltipContent>You can't disable your own account</TooltipContent>
                    </Tooltip>
                  ) : (
                    <Switch checked={m.isActive} onCheckedChange={() => toggleActive(m)} aria-label={`Active: ${m.name}`} />
                  )}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {m.lastLoginAt ? timeAgo(m.lastLoginAt) : <span className="text-muted-foreground">Never</span>}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <Button variant="ghost" onClick={() => setEditing(m)} aria-label={`Edit ${m.name}`}>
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
  );

  return (
    <>
      <PageHeader
        title="Staff & access"
        subtitle="Invite your team and control what each person can see and do."
        extra={
          <Button onClick={() => setEditing({})}>
            <PlusIcon aria-hidden data-icon="inline-start" />
            Add staff member
          </Button>
        }
      />
      <SectionTabs
        label="Staff view"
        items={[
          { key: 'people', label: 'People', icon: <UsersIcon aria-hidden />, children: people },
          {
            key: 'roles',
            label: 'Roles & permissions',
            icon: <ShieldCheckIcon aria-hidden />,
            children: (
              <Card className="gap-0 pb-0">
                <CardHeader className="pb-3">
                  <CardTitle>What each role can do</CardTitle>
                </CardHeader>
                <CardContent className="border-t px-0">
                  <AccessMatrix />
                </CardContent>
              </Card>
            ),
          },
        ]}
      />
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-md">
          {editing && <StaffForm key={editing.id ?? 'new'} member={editing} onClose={() => setEditing(null)} />}
        </SheetContent>
      </Sheet>
    </>
  );
}
