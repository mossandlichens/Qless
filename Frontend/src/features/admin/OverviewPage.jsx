import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ChevronRightIcon } from '../../design-system/icons';
import { LoadTag, PageHeader, PersonCell, StatCard, TokenCode, formatMinutes, queueLoad, useTerms } from '../../design-system';
import { selectUser } from '../auth/authSlice';
import { useOverview } from '../queues/queueApi';
import { useAnalytics } from './adminApi';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

const tick = { fill: 'var(--muted-foreground)', fontSize: 12 };

// Admin home. Designed to be understood in a few seconds:
// one status line, three numbers, then which departments need attention.
export default function OverviewPage() {
  const terms = useTerms();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const { data: services, isLoading: loadingQueues } = useOverview();
  const { data: analytics, isLoading: loadingStats } = useAnalytics();
  const loading = loadingQueues || loadingStats;

  const sorted = [...(services ?? [])].sort((a, b) => b.estimatedWaitMinutes - a.estimatedWaitMinutes);
  const veryBusy = sorted.filter((s) => queueLoad(s.estimatedWaitMinutes).level === 'very-busy');
  const waiting = sorted.reduce((n, s) => n + s.waitingCount, 0);
  const serving = sorted.reduce((n, s) => n + s.nowServing.length, 0);
  const k = analytics?.kpis;
  const busiest = sorted[0];
  const busyStaff = (analytics?.byProvider ?? []).filter((p) => p.busy).length;
  const firstName = user.name.split(' ')[0];

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={`Here's what's happening at ${user.organization?.name ?? 'your organization'} right now.`}
      />

      {loading ? (
        <div className="grid gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <div className="grid gap-4">
          {/* Four plain cards: label, number, one line that says whether it's good or bad. */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Waiting now"
              value={waiting}
              footer={`Across ${sorted.length} ${(sorted.length === 1 ? terms.service : terms.services).toLowerCase()}`}
            />
            <StatCard
              title="Being served"
              value={serving}
              footer={`${busyStaff} of ${analytics.byProvider.length} ${terms.providers.toLowerCase()} busy`}
            />
            <StatCard
              title="Finished today"
              value={k?.completed ?? 0}
              footer={`Typical wait ${formatMinutes(k?.avgWaitMinutes)}`}
              footerTone="success"
            />
            <StatCard
              title="Busiest right now"
              value={busiest && busiest.waitingCount ? busiest.name : 'All calm'}
              footer={
                veryBusy.length
                  ? `Very busy · about ${formatMinutes(busiest.estimatedWaitMinutes)} wait`
                  : `All ${terms.services.toLowerCase()} running smoothly`
              }
              footerTone={veryBusy.length ? 'error' : 'success'}
            />
          </div>

          <div className="grid items-start gap-4 xl:grid-cols-[3fr_2fr]">
            <Card className="gap-0 pb-0">
              <CardHeader className="pb-3">
                <CardTitle>{`${terms.services} right now`}</CardTitle>
                <CardAction className="text-muted-foreground">Busiest first</CardAction>
              </CardHeader>
              <ul>
                {sorted.map((s) => {
                  const load = queueLoad(s.estimatedWaitMinutes);
                  return (
                    <li
                      key={s.id}
                      onClick={() => navigate(`/app/queues?service=${s.id}`)}
                      className="flex cursor-pointer flex-wrap items-center gap-4 border-t px-4 py-3 hover:bg-muted/50"
                    >
                      <div className="min-w-0 flex-[1_1_180px]">
                        <div className="flex items-center gap-2">
                          <Link to={`/app/queues?service=${s.id}`} className="font-medium text-primary hover:underline">
                            {s.name}
                          </Link>
                          <LoadTag load={load} />
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {s.nowServing.length ? (
                            <>
                              Now serving <TokenCode code={s.nowServing[0].displayCode} size="sm" muted />
                              {s.nowServing[0].room && ` in ${s.nowServing[0].room}`}
                            </>
                          ) : (
                            'Nobody being served'
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-medium tabular-nums">{s.waitingCount}</span>
                        <span className="text-muted-foreground"> waiting</span>
                        <span className="block text-xs text-muted-foreground">about {formatMinutes(s.estimatedWaitMinutes)}</span>
                      </div>
                      <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
                    </li>
                  );
                })}
              </ul>
            </Card>

            <Card className="gap-0 pb-0">
              <CardHeader className="pb-3">
                <CardTitle>{`${terms.providers} today`}</CardTitle>
              </CardHeader>
              <ul>
                {analytics.byProvider.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-t px-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <PersonCell name={p.name} subtitle={p.service} size="sm" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <span aria-hidden className={cn('size-2 rounded-full', p.busy ? 'bg-primary' : 'bg-muted-foreground')} />
                      {p.busy ? 'Busy' : 'Free'}
                    </span>
                    <span className="w-16 text-right text-xs text-muted-foreground">{p.served} seen</span>
                  </li>
                ))}
              </ul>
              <div className="border-t p-1">
                <Button variant="ghost" className="w-full" onClick={() => navigate('/app/staff')}>
                  Manage staff
                </Button>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Arrivals today</CardTitle>
              <CardDescription>People who joined a queue, by hour</CardDescription>
            </CardHeader>
            <CardContent>
              {/* The chart is a picture for sighted users; screen readers get the same numbers as a table. */}
              <figure aria-labelledby="arrivals-caption">
                <figcaption id="arrivals-caption" className="qless-sr-only">
                  Bar chart of people who joined a queue each hour today. The same data follows as a table.
                </figcaption>
                <div className="h-56" aria-hidden="true">
                  <ResponsiveContainer>
                    <BarChart accessibilityLayer={false} data={analytics.hourly} margin={{ left: -20, right: 8, top: 8 }}>
                      <CartesianGrid vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="hour" tickFormatter={(h) => dayjs(h).format('h A')} tick={tick} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
                      <Tooltip
                        cursor={{ fill: 'var(--muted)' }}
                        contentStyle={{
                          background: 'var(--popover)',
                          color: 'var(--popover-foreground)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius)',
                          fontSize: 12,
                        }}
                        labelFormatter={(h) => dayjs(h).format('h:00 – h:59 A')}
                        formatter={(v) => [`${v} people`, 'Arrived']}
                      />
                      <Bar dataKey="issued" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={48} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {/* Wrapped: tables ignore the 1px size, so the hiding goes on a block. */}
                <div className="qless-sr-only">
                  <table>
                    <caption>Arrivals by hour today</caption>
                    <thead>
                      <tr>
                        <th scope="col">Hour</th>
                        <th scope="col">People arrived</th>
                        <th scope="col">Finished</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.hourly.map((h) => (
                        <tr key={h.hour}>
                          <th scope="row">{dayjs(h.hour).format('h A')}</th>
                          <td>{h.issued}</td>
                          <td>{h.completed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </figure>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
