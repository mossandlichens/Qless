import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { toast } from 'sonner';
import { z } from 'zod';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { FormField } from '@/components/form-field';
import { useForm } from '@/lib/form';
import { InfoIcon } from 'lucide-react';
import { LockIcon, MapPinIcon, SaveIcon, ShieldCheckIcon, UserIcon } from '../../design-system/icons';
import { PageHeader, RoleTag, SectionTabs, UserAvatar, termsFor, timeAgo } from '../../design-system';
import { isStaffRole, selectUser } from '../auth/authSlice';
import { useChangePassword, useUpdateProfile } from '../auth/authApi';
import { passwordSchema } from '../auth/RegisterPage';
import { ErrorAlert } from '../auth/LoginPage';

const detailsSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  phone: z
    .string()
    .trim()
    .refine((v) => !v || /^\+?[\d\s()-]{7,20}$/.test(v), 'Enter a valid phone number'),
  title: z.string().trim(),
});

const securitySchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: passwordSchema,
    confirm: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => !v.confirm || v.newPassword === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });

function SubmitButton({ pending, icon: Icon, children }) {
  return (
    <Button type="submit" disabled={pending} className="self-start">
      {pending ? <Spinner data-icon="inline-start" /> : <Icon aria-hidden data-icon="inline-start" />}
      {children}
    </Button>
  );
}

function DetailsForm({ user }) {
  const update = useUpdateProfile();
  const staff = isStaffRole(user.role);
  const form = useForm({ initial: { name: user.name, phone: user.phone ?? '', title: user.title ?? '' }, schema: detailsSchema });
  const onSubmit = form.handleSubmit((v) => update.mutate(staff ? v : { name: v.name, phone: v.phone }, { onSuccess: () => toast.success('Profile updated') }));
  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-lg flex-col gap-5">
      <FormField label="Full name" required name="name" error={form.errors.name}>
        <Input autoComplete="name" {...form.bind('name')} />
      </FormField>
      <FormField label="Email" description="Contact your administrator to change your sign-in email.">
        <Input value={user.email} disabled readOnly />
      </FormField>
      <FormField label="Phone" name="phone" error={form.errors.phone}>
        <Input type="tel" placeholder="+1 (555) 123-4567" autoComplete="tel" {...form.bind('phone')} />
      </FormField>
      {staff && (
        <FormField label="Job title" name="title">
          <Input placeholder="e.g. Senior Stylist" {...form.bind('title')} />
        </FormField>
      )}
      <ErrorAlert error={update.isError && update.error} />
      <SubmitButton pending={update.isPending} icon={SaveIcon}>
        Save changes
      </SubmitButton>
    </form>
  );
}

function SecurityForm() {
  const change = useChangePassword();
  const form = useForm({ initial: { currentPassword: '', newPassword: '', confirm: '' }, schema: securitySchema });
  const onSubmit = form.handleSubmit(({ currentPassword, newPassword }) =>
    change.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          form.reset();
          toast.success('Password changed. Other devices have been signed out.');
        },
      },
    ),
  );
  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-lg flex-col gap-5">
      <Alert>
        <InfoIcon aria-hidden />
        <AlertTitle>Changing your password signs you out on every other device.</AlertTitle>
      </Alert>
      <FormField label="Current password" required name="currentPassword" error={form.errors.currentPassword}>
        <Input type="password" autoComplete="current-password" {...form.bind('currentPassword')} />
      </FormField>
      <FormField
        label="New password"
        required
        name="newPassword"
        error={form.errors.newPassword}
        description="At least 8 characters, with a letter and a number."
      >
        <Input type="password" autoComplete="new-password" {...form.bind('newPassword')} />
      </FormField>
      <FormField label="Confirm new password" required name="confirm" error={form.errors.confirm}>
        <Input type="password" autoComplete="new-password" {...form.bind('confirm')} />
      </FormField>
      <ErrorAlert error={change.isError && change.error} />
      <SubmitButton pending={change.isPending} icon={ShieldCheckIcon}>
        Update password
      </SubmitButton>
    </form>
  );
}

function Detail({ label, children }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const user = useSelector(selectUser);
  const terms = termsFor(user.organization?.industry);

  return (
    <>
      <PageHeader title="My profile" subtitle="Manage your personal details and password." />
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <Card className="self-start">
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <UserAvatar name={user.name} size="lg" />
              <h2 className="text-base font-medium">{user.name}</h2>
              {user.title && <span className="text-muted-foreground">{user.title}</span>}
              <RoleTag role={user.role} title={user.title} />
            </div>
            <Separator />
            <dl className="divide-y">
              <Detail label="Email">{user.email}</Detail>
              <Detail label="Phone">{user.phone ?? '—'}</Detail>
              {user.organization && <Detail label="Organization">{user.organization.name}</Detail>}
              {user.service && <Detail label={terms.service}>{user.service.name}</Detail>}
              {user.room && (
                <Detail label={terms.room}>
                  <span className="inline-flex items-center gap-1">
                    <MapPinIcon aria-hidden /> {user.room}
                  </span>
                </Detail>
              )}
              <Detail label="Member since">{dayjs(user.createdAt).format('MMM D, YYYY')}</Detail>
              <Detail label="Last sign-in">{timeAgo(user.lastLoginAt)}</Detail>
            </dl>
          </CardContent>
        </Card>
        <Card className="self-start">
          <CardContent>
            <SectionTabs
              label="Profile section"
              items={[
                { key: 'details', label: 'Personal details', icon: <UserIcon aria-hidden />, children: <DetailsForm user={user} /> },
                { key: 'security', label: 'Password & security', icon: <LockIcon aria-hidden />, children: <SecurityForm /> },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
