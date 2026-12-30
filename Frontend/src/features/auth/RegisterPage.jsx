import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { FormField } from '@/components/form-field';
import { useForm } from '@/lib/form';
import { InfoIcon } from 'lucide-react';
import { UserPlusIcon } from '../../design-system/icons';
import AuthLayout from '../../layouts/AuthLayout';
import { useRegister } from './authApi';
import { ErrorAlert, emailSchema } from './LoginPage';

// The password rules, shared with the profile page (and the server's own).
export const passwordSchema = z
  .string()
  .min(1, 'Choose a password')
  .min(8, 'At least 8 characters')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');

// Kept for older callers: the same rules as plain checks.
export const passwordRules = [
  { required: true, message: 'Choose a password' },
  { min: 8, message: 'At least 8 characters' },
  { pattern: /[A-Za-z]/, message: 'Include at least one letter' },
  { pattern: /\d/, message: 'Include at least one number' },
];

const schema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name'),
    email: emailSchema,
    phone: z.string().trim(),
    password: passwordSchema,
    confirm: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => !v.confirm || v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });

export default function RegisterPage() {
  const register = useRegister();
  const navigate = useNavigate();
  const form = useForm({ initial: { name: '', email: '', phone: '', password: '', confirm: '' }, schema });

  const onSubmit = form.handleSubmit(({ confirm, phone, ...values }) =>
    register.mutate({ ...values, ...(phone && { phone }) }, { onSuccess: () => navigate('/app/book', { replace: true }) }),
  );

  return (
    <AuthLayout>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="text-lg font-medium">Create your account</h1>
          </CardTitle>
          <CardDescription>Book tokens online and track your place in line from anywhere.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
            <FormField label="Full name" required name="name" error={form.errors.name}>
              <Input placeholder="Jordan Avery" autoComplete="name" {...form.bind('name')} />
            </FormField>
            <FormField label="Email" required name="email" error={form.errors.email}>
              <Input type="email" placeholder="you@example.com" autoComplete="email" {...form.bind('email')} />
            </FormField>
            <FormField label="Mobile number" name="phone" description="Used by the front desk if they need to reach you.">
              <Input type="tel" placeholder="+1 (555) 123-4567" autoComplete="tel" {...form.bind('phone')} />
            </FormField>
            <FormField
              label="Password"
              required
              name="password"
              error={form.errors.password}
              description="At least 8 characters, with a letter and a number."
            >
              <Input type="password" autoComplete="new-password" {...form.bind('password')} />
            </FormField>
            <FormField label="Confirm password" required name="confirm" error={form.errors.confirm}>
              <Input type="password" autoComplete="new-password" {...form.bind('confirm')} />
            </FormField>
            <ErrorAlert error={register.isError && register.error} />
            <Button type="submit" className="w-full" disabled={register.isPending}>
              {register.isPending ? <Spinner data-icon="inline-start" /> : <UserPlusIcon aria-hidden data-icon="inline-start" />}
              Create account
            </Button>
          </form>
          <p className="text-center text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-foreground">
              Sign in
            </Link>
          </p>
          <Alert>
            <InfoIcon aria-hidden />
            <AlertTitle>Work at a hospital, salon or service centre?</AlertTitle>
            <AlertDescription>Staff accounts are created by your organization's administrator.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
