import { useDispatch, useSelector } from 'react-redux';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { FormField } from '@/components/form-field';
import { useForm } from '@/lib/form';
import { CopyIcon, ExternalLinkIcon, MonitorIcon, SaveIcon } from '../../design-system/icons';
import { INDUSTRIES, PageHeader, termsFor } from '../../design-system';
import { api } from '../../lib/api';
import { setUser } from '../auth/authSlice';
import { useOrganization, useSaveOrganization } from './adminApi';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the organization name'),
  industry: z.enum(Object.keys(INDUSTRIES)),
  address: z.string().max(200).optional(),
  phone: z.string().optional(),
  email: z.email('Enter a valid email').or(z.literal('')).optional(),
});

const industryItems = Object.entries(INDUSTRIES).map(([value, { label }]) => ({ value, label }));

// The business-details form, plus its live values (the terminology preview follows the chosen industry).
function useBusinessForm(organization) {
  const save = useSaveOrganization();
  const dispatch = useDispatch();
  const form = useForm({
    schema,
    initial: {
      name: organization.name ?? '',
      industry: organization.industry,
      address: organization.address ?? '',
      phone: organization.phone ?? '',
      email: organization.email ?? '',
    },
  });
  const { bind, errors, values, setValue } = form;
  // Industry drives terminology everywhere, so refresh the session user after saving.
  const onValid = (data) => save.mutate(data, { onSuccess: () => api.get('/auth/me').then((r) => dispatch(setUser(r.data.user))) });

  const node = (
    <form onSubmit={form.handleSubmit(onValid)} noValidate className="flex flex-col gap-5">
      <FormField label="Organization name" required name="name" error={errors.name}>
        <Input {...bind('name')} />
      </FormField>
      <Select items={industryItems} value={values.industry} onValueChange={(v) => setValue('industry', v)}>
        <FormField
          label="Industry"
          required
          name="industry"
          error={errors.industry}
          description="Changes the labels used across the app, e.g. Patient vs Client"
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
        </FormField>
        <SelectContent>
          {Object.entries(INDUSTRIES).map(([value, { label, icon: Icon }]) => (
            <SelectItem key={value} value={value}>
              <Icon aria-hidden />
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FormField label="Address" name="address" error={errors.address}>
        <Textarea {...bind('address')} rows={2} />
      </FormField>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Phone" name="phone" error={errors.phone}>
          <Input {...bind('phone')} type="tel" />
        </FormField>
        <FormField label="Contact email" name="email" error={errors.email}>
          <Input {...bind('email')} type="email" />
        </FormField>
      </div>
      <Button type="submit" className="self-start" disabled={save.isPending}>
        <SaveIcon aria-hidden data-icon="inline-start" />
        Save changes
      </Button>
    </form>
  );
  return { values, node };
}

const TERMS = [
  ['People you serve', 'customers'],
  ['Staff who serve them', 'providers'],
  ['Queues are called', 'services'],
  ['Locations are called', 'room'],
  ['A visit is a', 'visit'],
];

function Settings({ organization }) {
  const orgId = useSelector((s) => s.auth.user?.organizationId);
  const { values, node } = useBusinessForm(organization);
  const terms = termsFor(values.industry);
  const displayUrl = `${window.location.origin}${import.meta.env.BASE_URL}display/${orgId}`;

  const copy = () =>
    navigator.clipboard
      .writeText(displayUrl)
      .then(() => toast.success('Link copied'))
      .catch(() => toast.error('Could not copy the link. Select it and copy it instead.'));

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[7fr_5fr]">
      <Card>
        <CardHeader>
          <CardTitle>Business details</CardTitle>
        </CardHeader>
        <CardContent>{node}</CardContent>
      </Card>
      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Terminology preview</CardTitle>
            <CardDescription>These labels appear throughout the app for your team and visitors.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y rounded-lg border">
              {TERMS.map(([label, key]) => (
                <div key={key} className="grid grid-cols-2 gap-3 px-3 py-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd>{terms[key]}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MonitorIcon aria-hidden className="size-4" /> Waiting-room display
            </CardTitle>
            <CardDescription>
              Open this link on a TV in your waiting area. It shows who is being served and where, updating live. No sign-in required and no names are
              shown.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Input readOnly aria-label="Waiting-room display link" value={displayUrl} onFocus={(e) => e.target.select()} />
            <Tooltip>
              <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Copy link" onClick={copy} />}>
                <CopyIcon aria-hidden />
              </TooltipTrigger>
              <TooltipContent>Copy link</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={<Button variant="outline" size="icon" aria-label="Open display" onClick={() => window.open(displayUrl, '_blank', 'noopener')} />}
              >
                <ExternalLinkIcon aria-hidden />
              </TooltipTrigger>
              <TooltipContent>Open display</TooltipContent>
            </Tooltip>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { data, isLoading } = useOrganization();
  return (
    <>
      <PageHeader title="Settings" subtitle="Your business details, the words Qless uses, and your waiting-room screen." />
      {isLoading || !data ? <Skeleton className="h-96 w-full" /> : <Settings organization={data} />}
    </>
  );
}
