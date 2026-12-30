import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronDownIcon, MegaphoneIcon } from '../../design-system/icons';
import {
  EmptyState,
  HowItWorks,
  PageHeader,
  PersonCell,
  PriorityTag,
  StatusTag,
  TokenCode,
  formatMinutes,
  formatTime,
  useTerms,
} from '../../design-system';
import { useCallNext, useManage, useOverview } from './queueApi';
import TokenActions from './TokenActions';
import TokenDrawer from './TokenDrawer';

// The token code opens the details sheet; the whole row does too, for mouse users.
function CodeLink({ code, onOpen }) {
  return (
    <button type="button" onClick={(e) => (e.stopPropagation(), onOpen())} aria-label={`${code} details`} className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
      <TokenCode code={code} size="sm" />
    </button>
  );
}

export default function QueuesPage() {
  const terms = useTerms();
  const [params, setParams] = useSearchParams();
  const { data: overview, isLoading: loadingOverview } = useOverview();
  const serviceId = params.get('service') ?? overview?.[0]?.id;
  const { data, isLoading } = useManage(serviceId);
  const callNext = useCallNext();
  const [selectedId, setSelectedId] = useState(null);
  const [finishedPage, setFinishedPage] = useState(0);
  const all = useMemo(() => [...(data?.active ?? []), ...(data?.finished ?? [])], [data]);
  const selected = all.find((t) => t.id === selectedId);

  const waiting = (data?.active ?? []).filter((x) => x.status === 'WAITING');
  const position = (t) => waiting.indexOf(t) + 1;

  if (loadingOverview) return <Skeleton className="h-64 w-full" />;
  if (!overview?.length) return <EmptyState title={`No ${terms.services.toLowerCase()} to manage`} />;

  const finished = data?.finished ?? [];
  const PAGE = 10;
  const finishedRows = finished.slice(finishedPage * PAGE, finishedPage * PAGE + PAGE);
  const pages = Math.ceil(finished.length / PAGE);

  return (
    <>
      <PageHeader title="Queues" subtitle={`Pick a ${terms.service.toLowerCase()} to see who is waiting and call the next person.`} />
      <HowItWorks
        id="queues"
        steps={[
          { title: 'Call next', text: 'The next person is notified and shown on the display screen.' },
          { title: 'Start', text: 'Press Start when they arrive.' },
          { title: 'Complete', text: 'Press Complete when you are done. Use ⋯ for more options.' },
        ]}
      />

      <Tabs value={serviceId} onValueChange={(v) => (setParams({ service: v }), setFinishedPage(0))} className="mb-4">
        <div className="max-w-full overflow-x-auto">
          <TabsList aria-label={terms.services}>
            {overview.map((s) => (
              <TabsTrigger key={s.id} value={s.id} className="px-2">
                {s.name}
                {/* Waiting count as a secondary badge, like TaskFlow's column counts. */}
                <Badge variant="secondary" className="bg-background group-data-active:bg-muted">
                  {s.waitingCount}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      {isLoading || !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="flex flex-col gap-4">
          <Card className="pb-0">
            <CardHeader>
              <CardTitle>{data.service.name}</CardTitle>
              <CardDescription>
                {data.waitingCount} waiting · about {formatMinutes(data.estimatedWaitMinutes)} · {data.completedCount} finished today
              </CardDescription>
              <CardAction>
                <Button disabled={!data.waitingCount || callNext.isPending} onClick={() => callNext.mutate(serviceId)}>
                  {callNext.isPending ? <Spinner data-icon="inline-start" /> : <MegaphoneIcon aria-hidden data-icon="inline-start" />}
                  Call next
                </Button>
              </CardAction>
            </CardHeader>
            {data.active.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 pl-4">#</TableHead>
                    <TableHead>Token</TableHead>
                    <TableHead>{terms.customer}</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden sm:table-cell">Waited</TableHead>
                    <TableHead className="pr-4">
                      <span className="qless-sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.active.map((t) => (
                    <TableRow key={t.id} className="cursor-pointer" onClick={() => setSelectedId(t.id)}>
                      <TableCell className="pl-4 text-muted-foreground">
                        {t.status === 'WAITING' ? position(t) : <span role="img" aria-label="Being served" className="inline-block size-2 rounded-full bg-primary" />}
                      </TableCell>
                      <TableCell>
                        <CodeLink code={t.displayCode} onOpen={() => setSelectedId(t.id)} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          <PersonCell name={t.customerName} subtitle={t.customerPhone} size="sm" />
                          <PriorityTag priority={t.priority} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusTag status={t.status} />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{formatMinutes(dayjs(t.calledAt ?? undefined).diff(t.createdAt, 'minute', true))}</TableCell>
                      <TableCell className="pr-4 text-right">
                        <TokenActions token={t} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <CardContent className="pb-4">
                <EmptyState title="Queue is clear" description="New tokens will appear here instantly." />
              </CardContent>
            )}
          </Card>

          <Collapsible className="rounded-xl bg-card ring-1 ring-foreground/10">
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 font-medium outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50">
              {`Already finished today (${finished.length})`}
              <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground transition-transform group-data-[panel-open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              {finished.length ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-4">Token</TableHead>
                        <TableHead>{terms.customer}</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden md:table-cell">{terms.provider}</TableHead>
                        <TableHead className="pr-4">Finished</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {finishedRows.map((t) => (
                        <TableRow key={t.id} className="cursor-pointer" onClick={() => setSelectedId(t.id)}>
                          <TableCell className="pl-4">
                            <CodeLink code={t.displayCode} onOpen={() => setSelectedId(t.id)} />
                          </TableCell>
                          <TableCell>{t.customerName}</TableCell>
                          <TableCell>
                            <StatusTag status={t.status} />
                          </TableCell>
                          <TableCell className="hidden md:table-cell">{t.provider?.name ?? '—'}</TableCell>
                          <TableCell className="pr-4">{formatTime(t.completedAt ?? t.updatedAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {pages > 1 && (
                    <div className="flex items-center justify-end gap-2 border-t px-4 py-2">
                      <span className="text-muted-foreground">
                        Page {finishedPage + 1} of {pages}
                      </span>
                      <Button variant="outline" size="sm" disabled={finishedPage === 0} onClick={() => setFinishedPage((p) => p - 1)}>
                        Previous
                      </Button>
                      <Button variant="outline" size="sm" disabled={finishedPage >= pages - 1} onClick={() => setFinishedPage((p) => p + 1)}>
                        Next
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="px-4 pb-4 text-muted-foreground">Nothing finished yet today.</p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </div>
      )}
      <TokenDrawer token={selected ? { ...selected, service: data?.service } : null} onClose={() => setSelectedId(null)} />
    </>
  );
}
