import { Link, useParams } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';
import { useConfirm } from '@/components/confirm';
import { cn } from '@/lib/utils';
import { ArrowLeftIcon, BanIcon, CircleCheckBigIcon, MapPinIcon, RefreshCwIcon } from '../../design-system/icons';
import { EmptyState, LiveBadge, Loading, SourceTag, StatusTag, TokenCode, formatMinutes, formatTime, termsFor } from '../../design-system';
import { errorMessage } from '../../lib/api';
import { useCancelToken, usePublicBoard, useToken } from './customerApi';

const STEP = { WAITING: 1, CALLED: 2, SERVING: 2, COMPLETED: 3 };

// The visit's steps as a vertical list: done steps get a filled dot, the current one a ring.
function Steps({ items, current, failed }) {
  return (
    <ol className="flex flex-col">
      {items.map((title, i) => {
        const done = i < current;
        const now = i === current;
        return (
          <li key={i} className="relative flex gap-3 pb-4 last:pb-0" aria-current={now ? 'step' : undefined}>
            {i < items.length - 1 && <span aria-hidden className={cn('absolute top-5 left-[7px] h-[calc(100%-16px)] w-px', done ? 'bg-primary' : 'bg-border')} />}
            <span
              aria-hidden
              className={cn(
                'relative mt-0.5 size-4 shrink-0 rounded-full border-2',
                done && 'border-primary bg-primary',
                now && (failed ? 'border-destructive bg-destructive' : 'border-primary bg-background'),
                !done && !now && 'border-border bg-background',
              )}
            />
            <span className={cn(now ? 'font-medium' : done ? 'text-foreground' : 'text-muted-foreground', now && failed && 'text-destructive')}>
              {title}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Detail({ label, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

export default function TokenDetailPage() {
  const { id } = useParams();
  const confirm = useConfirm();
  const { data: token, isLoading, isError, error } = useToken(id);
  const { data: board } = usePublicBoard(token?.service.organizationId);
  const cancel = useCancelToken();

  if (isLoading) return <Loading />;
  if (isError) return <EmptyState className="mt-8" title="Token not found" description={errorMessage(error)} />;

  const terms = termsFor(token.service.organization.industry);
  const serviceBoard = board?.services.find((s) => s.id === token.serviceId);
  const ended = ['CANCELLED', 'NO_SHOW', 'TRANSFERRED'].includes(token.status);
  const waiting = token.status === 'WAITING';
  const called = token.status === 'CALLED';

  const onCancel = async () => {
    if (await confirm({ title: 'Cancel this token?', description: "You'll lose your place in line.", confirmLabel: 'Cancel token', cancelLabel: 'Keep it', destructive: true })) {
      cancel.mutate(token.id);
    }
  };

  return (
    <>
      <Link to="/app/my-tokens" className={cn(buttonVariants({ variant: 'ghost' }), 'mb-3 -ml-2')}>
        <ArrowLeftIcon aria-hidden data-icon="inline-start" />
        My tokens
      </Link>

      <div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
        <Card className={cn(called && 'ring-2 ring-primary')}>
          <CardContent className="flex flex-col items-center gap-1 text-center">
            <div className="mb-2 flex w-full items-center justify-between">
              <StatusTag status={token.status} />
              {!ended && token.status !== 'COMPLETED' && <LiveBadge />}
            </div>
            <span className="text-muted-foreground">{token.service.organization.name}</span>
            <h1 className="mb-4 text-lg font-medium">{token.service.name}</h1>
            <TokenCode code={token.displayCode} size="xl" />

            {called && (
              <Alert className="mt-6 text-left">
                <MapPinIcon aria-hidden />
                <AlertTitle>It's your turn</AlertTitle>
                <AlertDescription>
                  {`Please proceed to ${token.provider?.room ?? `the ${token.service.name} desk`}${token.provider ? ` — ${token.provider.name}` : ''}.`}
                </AlertDescription>
              </Alert>
            )}

            {waiting && (
              <div className="mt-6 flex w-full flex-col gap-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['Your position', `#${token.position}`],
                    ['Estimated wait', formatMinutes(token.estimatedWaitMinutes)],
                    ['Now serving', serviceBoard?.nowServing.map((n) => n.displayCode).join(', ') || '—'],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0 rounded-lg bg-muted/50 px-2 py-3">
                      <div className="text-xs text-muted-foreground">{label}</div>
                      <div className="mt-0.5 truncate text-lg font-medium">{value}</div>
                    </div>
                  ))}
                </div>
                <Progress value={Math.round(100 / token.position)} aria-label={`Position ${token.position} in line`} />
                <p className="text-xs text-muted-foreground">We'll notify you when you're #2 and again when you're called.</p>
              </div>
            )}

            {token.status === 'SERVING' && (
              <Alert className="mt-6 text-left">
                <RefreshCwIcon aria-hidden />
                <AlertTitle>{`Your ${terms.visit.toLowerCase()} is in progress`}</AlertTitle>
                {token.provider && (
                  <AlertDescription>{`With ${token.provider.name}${token.provider.room ? ` · ${token.provider.room}` : ''}.`}</AlertDescription>
                )}
              </Alert>
            )}

            {token.status === 'COMPLETED' && (
              <div className="mt-6 flex flex-col items-center gap-1">
                <CircleCheckBigIcon aria-hidden className="size-8 text-primary" />
                <div className="font-medium">All done</div>
                <div className="text-muted-foreground">{`Thanks for visiting ${token.service.organization.name}.`}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>
                <h2 className="text-base font-medium">Progress</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Steps
                failed={ended}
                current={ended ? 1 : STEP[token.status]}
                items={[
                  `Booked · ${formatTime(token.createdAt)}`,
                  ended ? { CANCELLED: 'Cancelled', NO_SHOW: 'Missed', TRANSFERRED: 'Referred elsewhere' }[token.status] : 'Waiting in line',
                  token.calledAt ? `Called · ${formatTime(token.calledAt)}` : 'Your turn',
                  token.completedAt && token.status === 'COMPLETED' ? `Completed · ${formatTime(token.completedAt)}` : 'Completed',
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>
                <h2 className="text-base font-medium">Details</h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <dl className="divide-y">
                <Detail label="Address">{token.service.organization.address}</Detail>
                <Detail label="Booked via">
                  <SourceTag source={token.source} />
                </Detail>
                {token.provider && (
                  <Detail label={terms.provider}>
                    {token.provider.name}
                    {token.provider.room && ` · ${token.provider.room}`}
                  </Detail>
                )}
              </dl>
              {waiting && (
                <Button variant="destructive" className="w-full" onClick={onCancel} disabled={cancel.isPending}>
                  {cancel.isPending ? <Spinner data-icon="inline-start" /> : <BanIcon aria-hidden data-icon="inline-start" />}
                  Cancel token
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
