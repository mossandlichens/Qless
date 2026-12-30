import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { MegaphoneIcon } from '../../design-system/icons';
import { BrandMark, EmptyState, Loading, TokenCode, formatMinutes, termsFor } from '../../design-system';
import { usePublicBoard } from '../customer/customerApi';

const useClock = () => {
  const [now, setNow] = useState(dayjs());
  useEffect(() => {
    const id = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};

const Label = ({ children }) => <div className="text-xs font-medium tracking-widest text-muted-foreground">{children}</div>;

// Public TV screen for waiting rooms. No sign-in; shows ticket codes and rooms only.
// Built from the same cards and tokens as the app, at TV sizes.
export default function DisplayBoardPage() {
  const { organizationId } = useParams();
  const qc = useQueryClient();
  const now = useClock();
  const { data, isLoading, isError } = usePublicBoard(organizationId);
  const [flash, setFlash] = useState(new Set());
  const seen = useRef(null);

  // EventSource works here because the stream is public (no auth header needed).
  useEffect(() => {
    const es = new EventSource(`/api/public/display/${organizationId}/stream`);
    es.addEventListener('queue', () => qc.invalidateQueries({ queryKey: ['queue', 'public', organizationId] }));
    return () => es.close();
  }, [organizationId, qc]);

  // Highlight tickets that were just called.
  useEffect(() => {
    if (!data) return;
    const current = new Set(data.services.flatMap((s) => s.nowServing.filter((t) => t.status === 'CALLED').map((t) => t.id)));
    if (seen.current) {
      const fresh = [...current].filter((id) => !seen.current.has(id));
      if (fresh.length) {
        setFlash(new Set(fresh));
        setTimeout(() => setFlash(new Set()), 8000);
      }
    }
    seen.current = current;
  }, [data]);

  if (isError)
    return (
      <main id="main" className="flex min-h-svh items-center justify-center bg-background p-4">
        <EmptyState title="Display not found" description="Check the link from your organization settings." />
      </main>
    );
  if (isLoading) return <Loading className="min-h-svh bg-background" />;

  const terms = termsFor(data.organization.industry);
  const calling = data.services.flatMap((s) => s.nowServing.filter((t) => t.status === 'CALLED').map((t) => ({ ...t, service: s.name })));
  const cols = data.services.length > 3 ? '2xl:grid-cols-4' : '2xl:grid-cols-3';

  return (
    <main id="main" className="flex min-h-svh flex-col gap-6 bg-background px-4 py-6 text-foreground sm:px-[max(16px,2vw)]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <BrandMark size={40} showName={false} />
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{data.organization.name}</h1>
            <p className="text-base text-muted-foreground">Please wait for your number to be called</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-4xl leading-none font-semibold tabular-nums sm:text-5xl">
            {now.format('h:mm')}
            <span className="ml-1.5 text-xl text-muted-foreground">{now.format('A')}</span>
          </div>
          <div className="text-muted-foreground">{now.format('dddd, MMMM D')}</div>
        </div>
      </header>

      {calling.length > 0 && (
        <section aria-label="Now calling" className="flex flex-wrap items-center gap-4 rounded-xl bg-primary/10 px-6 py-4 ring-1 ring-primary/30">
          <span className="flex items-center gap-2 text-lg font-medium text-primary">
            <MegaphoneIcon aria-hidden /> Now calling
          </span>
          {calling.map((t) => (
            <span key={t.id} className={cn('flex items-center gap-2 rounded-lg bg-card px-4 py-2 ring-1 ring-foreground/10', flash.has(t.id) && 'qless-flash')}>
              <TokenCode code={t.displayCode} size="lg" />
              <span className="text-lg">→ {t.room ?? t.service}</span>
            </span>
          ))}
        </section>
      )}

      <div className={cn('grid gap-5 md:grid-cols-2', data.services.length > 4 ? 'xl:grid-cols-3' : 'xl:grid-cols-2', cols)}>
        {data.services.map((s) => (
          <Card key={s.id} className="h-full">
            <CardHeader>
              <CardTitle className="text-xl">
                <h2>{s.name}</h2>
              </CardTitle>
              <CardAction>
                <span className="text-base text-muted-foreground tabular-nums">{s.prefix}</span>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              <div>
                <Label>NOW SERVING</Label>
                <div className="mt-2 flex flex-col gap-2">
                  {s.nowServing.length ? (
                    s.nowServing.map((t) => (
                      <div key={t.id} className={cn('flex items-center justify-between rounded-lg bg-muted px-4 py-2.5', flash.has(t.id) && 'qless-flash')}>
                        <TokenCode code={t.displayCode} size="lg" />
                        <span className="text-lg">{t.room ?? '—'}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-lg text-muted-foreground">—</span>
                  )}
                </div>
              </div>
              <div className="mt-auto">
                <Label>NEXT</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {s.upNext.slice(0, 4).map((t) => (
                    <span key={t.id} className="rounded-md bg-secondary px-2.5 py-1 text-lg font-semibold tabular-nums">
                      {t.displayCode}
                    </span>
                  ))}
                  {!s.upNext.length && <span className="text-muted-foreground">No one waiting</span>}
                </div>
                <p className="mt-3 text-muted-foreground">
                  {s.waitingCount} waiting · approx. {formatMinutes(s.estimatedWaitMinutes)}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-center text-muted-foreground">
        Book online and track your place at qless · Ask the front desk if you need help, {terms.customers.toLowerCase()} with priority needs are served first.
      </p>
    </main>
  );
}
