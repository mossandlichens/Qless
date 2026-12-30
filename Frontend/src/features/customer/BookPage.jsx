import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { ChevronRightIcon, CirclePlusIcon, ClockIcon, MapPinIcon, PhoneIcon, SearchIcon, UsersIcon } from '../../design-system/icons';
import { EmptyState, HowItWorks, INDUSTRIES, PageHeader, ToneTag, TokenCode, formatMinutes, termsFor } from '../../design-system';
import { useBookToken, useMyTokens, useOrganizations } from './customerApi';

const ACTIVE = ['WAITING', 'CALLED', 'SERVING'];
const waitText = (minutes) => (minutes < 1 ? 'No wait' : `about ${formatMinutes(minutes)}`);

// One line per service: what it is, then the wait and the action, always in the same places.
// Long waits are marked in the destructive colour, with the words beside it.
function ServiceRow({ service, org, held, onBook }) {
  const wait = service.estimatedWaitMinutes;
  return (
    <div className="flex flex-col gap-2 border-t pt-3">
      <div className="min-w-0">
        <div className="font-medium">{service.name}</div>
        {service.description && <p className="truncate text-xs text-muted-foreground">{service.description}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-muted-foreground">
            <UsersIcon aria-hidden /> {service.waitingCount} waiting
          </span>
          <span className={cn('inline-flex items-center gap-1 font-medium whitespace-nowrap', wait > 30 ? 'text-destructive' : 'text-foreground')}>
            <ClockIcon aria-hidden /> {waitText(wait)}
          </span>
        </div>
        {held ? (
          <ToneTag variant="default">You hold {held.displayCode}</ToneTag>
        ) : (
          <Button variant="outline" onClick={() => onBook(service, org)}>
            <CirclePlusIcon aria-hidden data-icon="inline-start" />
            Get token
          </Button>
        )}
      </div>
    </div>
  );
}

function Detail({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function BookPage() {
  const navigate = useNavigate();
  const [industry, setIndustry] = useState('ALL');
  const [q, setQ] = useState('');
  const [confirming, setConfirming] = useState(null);
  const { data: orgs, isLoading } = useOrganizations({ industry: industry === 'ALL' ? undefined : industry, q: q || undefined });
  const { data: mine = [] } = useMyTokens();
  const book = useBookToken();
  const active = mine.filter((t) => ACTIVE.includes(t.status));
  const heldFor = (serviceId) => active.find((t) => t.serviceId === serviceId);

  const onConfirm = () =>
    book.mutate(confirming.service.id, {
      onSuccess: (token) => {
        setConfirming(null);
        navigate(`/app/my-tokens/${token.id}`);
      },
    });

  return (
    <>
      <PageHeader title="Book a token" subtitle="See how long the wait is and save your place before you arrive." />
      <HowItWorks
        id="book"
        steps={[
          { title: 'Pick a place', text: 'Short waits say "No wait"; long ones are marked in red.' },
          { title: 'Get a token', text: 'You get a number and your place in line.' },
          { title: 'Relax', text: "We'll tell you when you're almost up and when it's your turn." },
        ]}
      />

      {active.length > 0 && (
        <Card size="sm" className="mb-4">
          <CardHeader>
            <CardTitle>{`You have ${active.length} active token${active.length > 1 ? 's' : ''}`}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {active.map((t) => (
              <Button
                key={t.id}
                variant="outline"
                className="h-auto max-w-full py-1.5 text-left whitespace-normal"
                onClick={() => navigate(`/app/my-tokens/${t.id}`)}
              >
                {t.displayCode} · {t.service.name} · {t.status === 'WAITING' ? `#${t.position} in line` : t.status.toLowerCase()}
                <ChevronRightIcon aria-hidden data-icon="inline-end" />
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="max-w-full overflow-x-auto">
          <Tabs value={industry} onValueChange={setIndustry}>
            <TabsList aria-label="Kind of place">
              <TabsTrigger value="ALL">All places</TabsTrigger>
              {['HEALTHCARE', 'SALON', 'SERVICE_CENTER', 'BANK'].map((k) => {
                const { label, icon: Icon } = INDUSTRIES[k];
                return (
                  <TabsTrigger key={k} value={k}>
                    <Icon aria-hidden />
                    {label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>
        <div className="relative w-full sm:ml-auto sm:w-72">
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search places and services"
            placeholder="Search a place, service or area"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : orgs?.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {orgs.map((org) => {
            const { icon: Icon, label } = termsFor(org.industry);
            return (
              <Card key={org.id}>
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle>
                          <h2 className="text-base font-medium">{org.name}</h2>
                        </CardTitle>
                        <Badge variant="secondary">{label}</Badge>
                      </div>
                      <CardDescription className="flex flex-col gap-0.5 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <MapPinIcon aria-hidden /> {org.address}
                        </span>
                        {org.phone && (
                          <span className="inline-flex items-center gap-1">
                            <PhoneIcon aria-hidden /> {org.phone}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {org.services.map((s) => (
                    <ServiceRow key={s.id} service={s} org={org} held={heldFor(s.id)} onBook={(service) => setConfirming({ service, org })} />
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No places match your search" description="Try another name or category." />
      )}

      <Dialog open={!!confirming} onOpenChange={(open) => !open && setConfirming(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm your token</DialogTitle>
            <DialogDescription>
              We'll notify you when you're close and again when it's your turn. You can cancel any time before you're called.
            </DialogDescription>
          </DialogHeader>
          {confirming && (
            <dl className="divide-y">
              <Detail label="Place">{confirming.org.name}</Detail>
              <Detail label={termsFor(confirming.org.industry).service}>{confirming.service.name}</Detail>
              <Detail label="People ahead">{confirming.service.waitingCount}</Detail>
              <Detail label="Estimated wait">{waitText(confirming.service.estimatedWaitMinutes)}</Detail>
              <Detail label="Your ticket">
                <TokenCode code={`${confirming.service.prefix}-···`} size="sm" />
              </Detail>
            </dl>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(null)}>
              Cancel
            </Button>
            <Button onClick={onConfirm} disabled={book.isPending}>
              {book.isPending ? <Spinner data-icon="inline-start" /> : <CirclePlusIcon aria-hidden data-icon="inline-start" />}
              Book token
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
