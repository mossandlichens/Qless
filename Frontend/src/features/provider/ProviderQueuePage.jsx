import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useConfirm } from '@/components/confirm';
import { cn } from '@/lib/utils';
import { CheckIcon, CirclePlayIcon, CircleXIcon, ClipboardListIcon, MapPinIcon, MegaphoneIcon, PhoneIcon, SaveIcon, Share2Icon } from '../../design-system/icons';
import {
  EmptyState,
  HowItWorks,
  PageHeader,
  PersonCell,
  PriorityTag,
  SourceTag,
  StatusTag,
  TokenCode,
  formatMinutes,
  formatTime,
  useTerms,
} from '../../design-system';
import { selectUser } from '../auth/authSlice';
import { useCallNext, useManage, useRecall, useSaveNotes, useUpdateStatus } from '../queues/queueApi';
import TransferModal from '../queues/TransferModal';

const useNow = (ms = 1000) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
};

const clock = (from, now) => {
  const s = Math.max(0, Math.floor((now - new Date(from)) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

const Spin = ({ busy, icon: Icon }) => (busy ? <Spinner data-icon="inline-start" /> : <Icon aria-hidden data-icon="inline-start" />);

function CurrentToken({ token, service }) {
  const terms = useTerms();
  const confirm = useConfirm();
  const now = useNow();
  const status = useUpdateStatus();
  const recall = useRecall();
  const saveNotes = useSaveNotes();
  const [notes, setNotes] = useState(token.notes ?? '');
  const [transferOpen, setTransferOpen] = useState(false);
  const set = (s) => status.mutate({ id: token.id, status: s, ...(notes !== (token.notes ?? '') && { notes }) });
  const since = token.status === 'SERVING' ? token.servedAt : token.calledAt;
  const called = token.status === 'CALLED';

  return (
    <Card className="ring-2 ring-primary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {called ? <MegaphoneIcon aria-hidden className="size-4 text-primary" /> : <ClipboardListIcon aria-hidden className="size-4 text-primary" />}
          {called ? `Waiting for ${terms.customer.toLowerCase()} to arrive` : `${terms.visit} in progress`}
        </CardTitle>
        <CardAction>
          <StatusTag status={token.status} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid items-center gap-6 md:grid-cols-[2fr_3fr]">
          <div className="flex flex-col items-center gap-3 text-center">
            <TokenCode code={token.displayCode} size="xl" />
            <div>
              <div className="text-xs text-muted-foreground">{called ? 'Since called' : 'Duration'}</div>
              <div className="text-3xl font-semibold tabular-nums">{clock(since, now)}</div>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <PersonCell
              name={token.customerName}
              subtitle={
                token.customerPhone ? (
                  <span className="inline-flex items-center gap-1">
                    <PhoneIcon aria-hidden /> {token.customerPhone}
                  </span>
                ) : (
                  'No phone on file'
                )
              }
              size="lg"
            />
            <div className="flex flex-wrap gap-1.5">
              <SourceTag source={token.source} />
              <PriorityTag priority={token.priority} />
            </div>
            <dl className="grid grid-cols-[6rem_1fr] gap-x-2 gap-y-1">
              <dt className="text-muted-foreground">Issued</dt>
              <dd>{formatTime(token.createdAt)}</dd>
              <dt className="text-muted-foreground">Waited</dt>
              <dd>{formatMinutes(dayjs(token.calledAt).diff(token.createdAt, 'minute', true))}</dd>
              <dt className="text-muted-foreground">{terms.service}</dt>
              <dd>{service.name}</dd>
            </dl>
          </div>
        </div>

        <Separator />
        <div className="flex flex-col gap-2">
          <label htmlFor="visit-notes" className="font-medium">
            Notes
          </label>
          <Textarea
            id="visit-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            placeholder={`Private notes about this ${terms.visit.toLowerCase()} (visible to staff only)`}
          />
          <div className="flex justify-end">
            <Button variant="outline" size="sm" disabled={notes === (token.notes ?? '') || saveNotes.isPending} onClick={() => saveNotes.mutate({ id: token.id, notes })}>
              <Spin busy={saveNotes.isPending} icon={SaveIcon} />
              Save notes
            </Button>
          </div>
        </div>

        <Separator />
        <div className="flex flex-wrap justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {called && (
              <>
                <Button size="lg" disabled={status.isPending} onClick={() => set('SERVING')}>
                  <Spin busy={status.isPending} icon={CirclePlayIcon} />
                  Start {terms.visit.toLowerCase()}
                </Button>
                <Button size="lg" variant="outline" disabled={recall.isPending} onClick={() => recall.mutate(token.id)}>
                  <Spin busy={recall.isPending} icon={MegaphoneIcon} />
                  Call again
                </Button>
              </>
            )}
            {token.status === 'SERVING' && (
              <Button size="lg" disabled={status.isPending} onClick={() => set('COMPLETED')}>
                <Spin busy={status.isPending} icon={CheckIcon} />
                Complete
              </Button>
            )}
            <Button size="lg" variant="outline" onClick={() => setTransferOpen(true)}>
              <Share2Icon aria-hidden data-icon="inline-start" />
              Refer
            </Button>
          </div>
          {called && (
            <Button
              size="lg"
              variant="destructive"
              onClick={async () => {
                const ok = await confirm({
                  title: `Mark ${token.displayCode} as missed?`,
                  description: `${token.customerName} did not respond. You can then call the next person.`,
                  confirmLabel: 'Mark as missed',
                  destructive: true,
                });
                if (ok) set('NO_SHOW');
              }}
            >
              <CircleXIcon aria-hidden data-icon="inline-start" />
              Missed
            </Button>
          )}
        </div>
      </CardContent>
      <TransferModal token={token} open={transferOpen} onClose={() => setTransferOpen(false)} />
    </Card>
  );
}

export default function ProviderQueuePage() {
  const user = useSelector(selectUser);
  const terms = useTerms();
  const { data, isLoading } = useManage(user.serviceId);
  const callNext = useCallNext();
  const now = useNow(30_000);

  if (!user.serviceId) {
    return <EmptyState className="mt-8" title={`You're not assigned to a ${terms.service.toLowerCase()} yet`} description="Ask your administrator to assign you." />;
  }
  if (isLoading || !data) return <Skeleton className="h-64 w-full" />;

  const waiting = data.active.filter((x) => x.status === 'WAITING');
  const mine = data.finished.filter((x) => x.providerId === user.id);
  const myCompleted = mine.filter((x) => x.status === 'COMPLETED');

  return (
    <>
      <PageHeader
        title="My queue"
        subtitle={
          <span className="flex flex-wrap items-center gap-x-2">
            <span>{data.service.name}</span>
            {user.room && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon aria-hidden /> {user.room}
                </span>
              </>
            )}
          </span>
        }
      />
      <HowItWorks
        id="my-queue"
        steps={[
          { title: 'Call next', text: `The ${terms.customer.toLowerCase()} is told to come to ${user.room ?? 'you'}.` },
          { title: 'Start', text: 'Press Start when they arrive. Missed? Mark them missed.' },
          { title: 'Complete', text: 'Press Complete when finished, or Refer to send them elsewhere.' },
        ]}
      />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {data.myCurrent ? (
            <CurrentToken key={data.myCurrent.id} token={data.myCurrent} service={data.service} />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-muted text-primary">
                  <MegaphoneIcon aria-hidden className="size-7" />
                </span>
                <div>
                  <h2 className="text-base font-medium">Ready for the next {terms.customer.toLowerCase()}?</h2>
                  <p className="text-muted-foreground">
                    {waiting.length ? `${waiting.length} waiting · next is ${waiting[0].displayCode}` : 'Nobody is waiting right now.'}
                  </p>
                </div>
                <Button size="lg" disabled={!waiting.length || callNext.isPending} onClick={() => callNext.mutate(user.serviceId)}>
                  <Spin busy={callNext.isPending} icon={MegaphoneIcon} />
                  Call next {terms.customer.toLowerCase()}
                </Button>
              </CardContent>
            </Card>
          )}

          <p className="mt-3 text-center text-muted-foreground">
            You've seen {myCompleted.length} {myCompleted.length === 1 ? terms.customer.toLowerCase() : terms.customers.toLowerCase()} today
            {myCompleted.length > 0 &&
              ` · about ${formatMinutes(myCompleted.reduce((n, x) => n + dayjs(x.completedAt).diff(x.servedAt ?? x.calledAt, 'minute', true), 0) / myCompleted.length)} each`}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <Card className="pb-0">
            <CardHeader>
              <CardTitle>Up next</CardTitle>
              <CardAction>
                <Badge variant="secondary">{waiting.length}</Badge>
              </CardAction>
            </CardHeader>
            {waiting.length ? (
              <ul className="border-t">
                {waiting.slice(0, 8).map((x, i) => (
                  <li key={x.id} className="flex items-center gap-3 border-b px-4 py-2.5 last:border-b-0">
                    <span className="w-4 text-muted-foreground">{i + 1}</span>
                    <TokenCode code={x.displayCode} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{x.customerName}</div>
                      <div className="text-xs text-muted-foreground">waiting {formatMinutes((now - new Date(x.createdAt)) / 60_000)}</div>
                    </div>
                    <PriorityTag priority={x.priority} />
                  </li>
                ))}
              </ul>
            ) : (
              <CardContent className="pb-4">
                <EmptyState title="Nobody waiting" />
              </CardContent>
            )}
          </Card>

          <Card className="pb-0">
            <CardHeader>
              <CardTitle>You recently finished</CardTitle>
            </CardHeader>
            {mine.length ? (
              <ul className="border-t">
                {mine.slice(0, 5).map((x) => (
                  <li key={x.id} className={cn('flex items-center justify-between gap-3 border-b px-4 py-2.5 last:border-b-0')}>
                    <span className="flex min-w-0 items-center gap-2">
                      <TokenCode code={x.displayCode} size="sm" muted />
                      <span className="truncate">{x.customerName}</span>
                    </span>
                    <StatusTag status={x.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <CardContent className="pb-4">
                <EmptyState title="Nothing yet today" />
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
