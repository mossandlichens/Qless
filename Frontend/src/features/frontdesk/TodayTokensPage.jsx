import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { SearchIcon } from '../../design-system/icons';
import {
  EmptyState,
  PageHeader,
  PersonCell,
  PriorityTag,
  StatusTag,
  TokenCode,
  formatMinutes,
  formatTime,
  tokenStatus,
  useTerms,
} from '../../design-system';
import { useServices, useTodayTokens } from '../queues/queueApi';
import TokenActions from '../queues/TokenActions';
import TokenDrawer from '../queues/TokenDrawer';

const ALL = 'all';
const PAGE = 15;

export default function TodayTokensPage() {
  const terms = useTerms();
  const [q, setQ] = useState('');
  const [serviceId, setServiceId] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const { data: services = [] } = useServices();
  const { data: tokens = [], isLoading } = useTodayTokens({
    q: q || undefined,
    serviceId: serviceId === ALL ? undefined : serviceId,
    status: status === ALL ? undefined : status,
  });
  const selected = useMemo(() => tokens.find((t) => t.id === selectedId) ?? null, [tokens, selectedId]);
  const pages = Math.max(1, Math.ceil(tokens.length / PAGE));
  const current = Math.min(page, pages - 1);
  const rows = tokens.slice(current * PAGE, current * PAGE + PAGE);

  const serviceItems = { [ALL]: `All ${terms.services.toLowerCase()}`, ...Object.fromEntries(services.map((s) => [s.id, s.name])) };
  const statusItems = { [ALL]: 'Any status', ...Object.fromEntries(Object.entries(tokenStatus).map(([k, v]) => [k, v.label])) };

  return (
    <>
      <PageHeader title="Find a token" subtitle="Search today's tokens by number, name or phone." />
      <Card className="gap-0 pb-0">
        {/* Filter bar, as TaskFlow's: search, then selects, then a count. */}
        <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
          <div className="relative w-72 max-w-full">
            <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              className="pl-8"
              aria-label="Search tokens"
              placeholder="Search token, name or phone"
              value={q}
              onChange={(e) => (setQ(e.target.value), setPage(0))}
            />
          </div>
          <Select items={serviceItems} value={serviceId} onValueChange={(v) => (setServiceId(v), setPage(0))}>
            <SelectTrigger className="w-52 max-w-full" aria-label={`Filter by ${terms.service.toLowerCase()}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(serviceItems).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select items={statusItems} value={status} onValueChange={(v) => (setStatus(v), setPage(0))}>
            <SelectTrigger className="w-40 max-w-full" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(statusItems).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="ml-auto text-muted-foreground">{tokens.length} tokens</span>
        </div>

        {isLoading ? (
          <div className="p-4">
            <Skeleton className="h-48 w-full" />
          </div>
        ) : rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Token</TableHead>
                <TableHead>{terms.customer}</TableHead>
                <TableHead className="hidden md:table-cell">{terms.service}</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden xl:table-cell">{terms.provider}</TableHead>
                <TableHead className="hidden sm:table-cell">Issued</TableHead>
                <TableHead className="pr-4">
                  <span className="qless-sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((t) => (
                <TableRow key={t.id} className="cursor-pointer" onClick={() => setSelectedId(t.id)}>
                  <TableCell className="pl-4">
                    <div className="flex flex-col items-start gap-1">
                      <button
                        type="button"
                        onClick={(e) => (e.stopPropagation(), setSelectedId(t.id))}
                        aria-label={`${t.displayCode} details`}
                        className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <TokenCode code={t.displayCode} size="sm" />
                      </button>
                      <PriorityTag priority={t.priority} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <PersonCell name={t.customerName} subtitle={t.customerPhone} size="sm" />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{t.service?.name}</TableCell>
                  <TableCell>
                    <StatusTag status={t.status} />
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    {t.provider ? (
                      <div>
                        <div>{t.provider.name}</div>
                        <div className="text-xs text-muted-foreground">{t.provider.room}</div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div>{formatTime(t.createdAt)}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.calledAt ? 'waited' : 'waiting'} {formatMinutes(dayjs(t.calledAt ?? undefined).diff(t.createdAt, 'minute', true))}
                    </div>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <TokenActions token={t} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-4">
            <EmptyState title="No tokens match" description="Try a different search or filter." />
          </div>
        )}
        {pages > 1 && (
          <div className="flex items-center justify-end gap-2 border-t px-4 py-2">
            <span className="text-muted-foreground">
              Page {current + 1} of {pages}
            </span>
            <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              Next
            </Button>
          </div>
        )}
      </Card>
      <TokenDrawer token={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
