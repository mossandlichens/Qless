import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { FormField } from '@/components/form-field';
import { useForm } from '@/lib/form';
import { CircleAlertIcon, HouseIcon, IdCardIcon, LogInIcon, ScissorsIcon, UserIcon } from '../../design-system/icons';
import { BrandMark } from '../../design-system';
import AuthLayout from '../../layouts/AuthLayout';
import { errorMessage } from '../../lib/api';
import { homePathFor } from '../../app/navigation';
import { useDemoLogin, useDemoStatus, useLogin } from './authApi';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email')
  .refine((v) => /^\S+@\S+\.\S+$/.test(v), 'Enter a valid email');

const schema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
});

// One click per role into the Luxe & Co. Hair Studio demo. Shown only when the server enables it.
const DEMO_ROLES = [
  { role: 'ADMIN', label: 'Admin', icon: HouseIcon },
  { role: 'RECEPTIONIST', label: 'Front desk', icon: IdCardIcon },
  { role: 'PROVIDER', label: 'Stylist', icon: ScissorsIcon },
  { role: 'CUSTOMER', label: 'Customer', icon: UserIcon },
];

export function ErrorAlert({ error, className }) {
  if (!error) return null;
  return (
    <Alert variant="destructive" className={className}>
      <CircleAlertIcon aria-hidden />
      <AlertTitle>{errorMessage(error)}</AlertTitle>
    </Alert>
  );
}

function DemoSignIn({ onSignedIn }) {
  const demo = useDemoLogin();
  return (
    <section aria-labelledby="demo-title" className="flex flex-col gap-3">
      <div>
        <h2 id="demo-title" className="font-medium">
          Try the demo
        </h2>
        <p className="text-xs text-muted-foreground">Explore a hair studio as any role. No password needed.</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {DEMO_ROLES.map(({ role, label, icon: Icon }) => {
          const busy = demo.isPending && demo.variables?.role === role;
          return (
            <Button
              key={role}
              variant="outline"
              disabled={demo.isPending && !busy}
              aria-busy={busy || undefined}
              onClick={() => demo.mutate({ role }, { onSuccess: ({ user }) => onSignedIn(user) })}
            >
              {busy ? <Spinner data-icon="inline-start" /> : <Icon aria-hidden data-icon="inline-start" />}
              {label}
            </Button>
          );
        })}
      </div>
      <ErrorAlert error={demo.isError && demo.error} />
    </section>
  );
}

export default function LoginPage() {
  const login = useLogin();
  const { data: demoEnabled } = useDemoStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm({ initial: { email: '', password: '' }, schema });

  const goHome = (user) => navigate(location.state?.from?.pathname ?? homePathFor(user.role), { replace: true });
  const onSubmit = form.handleSubmit((values) => login.mutate(values, { onSuccess: ({ user }) => goHome(user) }));

  return (
    <AuthLayout>
      <div className="mb-6 flex justify-center lg:hidden">
        <BrandMark />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="text-lg font-medium">Sign in</h1>
          </CardTitle>
          <CardDescription>Welcome back. Sign in to your workspace.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {demoEnabled && (
            <>
              <DemoSignIn onSignedIn={goHome} />
              <FieldSeparator className="text-xs">or sign in with your account</FieldSeparator>
            </>
          )}

          <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
            <FormField label="Email" required name="email" error={form.errors.email}>
              <Input type="email" placeholder="you@company.com" autoComplete="email" {...form.bind('email')} />
            </FormField>
            <FormField label="Password" required name="password" error={form.errors.password}>
              <Input type="password" placeholder="Your password" autoComplete="current-password" {...form.bind('password')} />
            </FormField>
            <ErrorAlert error={login.isError && login.error} />
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? <Spinner data-icon="inline-start" /> : <LogInIcon aria-hidden data-icon="inline-start" />}
              Sign in
            </Button>
          </form>

          <div className="flex flex-col gap-2 text-center text-muted-foreground">
            <p>
              New here?{' '}
              <Link to="/register" className="text-foreground">
                Create a customer account
              </Link>
            </p>
            <p className="text-xs">Staff accounts are created by your administrator.</p>
            {import.meta.env.VITE_DEMO && (
              <p className="text-xs">
                This demo runs in your browser and keeps its data on this device.{' '}
                <Button variant="link" className="h-auto p-0 text-xs" onClick={() => window.qlessDemo.reset()}>
                  Reset demo
                </Button>
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
