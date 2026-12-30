import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Badge, Button, Card, Col, Flex, Row, Skeleton, Typography, theme } from 'antd';
import { ChevronRightIcon, HouseIcon } from '../../design-system/icons';
import dayjs from 'dayjs';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  LoadTag,
  PageHeader,
  PersonCell,
  StatCard,
  TokenCode,
  chartColors,
  chartColorsDark,
  formatMinutes,
  queueLoad,
  useTerms,
} from '../../design-system';
import { selectUser } from '../auth/authSlice';
import { useOverview } from '../queues/queueApi';
import { useAnalytics } from './adminApi';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Admin home. Designed to be understood in a few seconds:
// one status line, three numbers, then which departments need attention.
export default function OverviewPage() {
  const { token } = theme.useToken();
  const terms = useTerms();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const mode = useSelector((st) => st.ui.themeMode);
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
        icon={HouseIcon}
        title={`${greeting()}, ${firstName}`}
        subtitle={`Here's what's happening at ${user.organization?.name ?? 'your organization'} right now.`}
      />

      {loading ? (
        <Skeleton active />
      ) : (
        <>
          {/* Four plain cards: label, number, one colored line that says whether it's good or bad. */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} xl={6}>
              <StatCard
                title="Waiting now"
                value={waiting}
                footer={`Across ${sorted.length} ${(sorted.length === 1 ? terms.service : terms.services).toLowerCase()}`}
              />
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <StatCard
                title="Being served"
                value={serving}
                footer={`${busyStaff} of ${analytics.byProvider.length} ${terms.providers.toLowerCase()} busy`}
              />
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <StatCard
                title="Finished today"
                value={k?.completed ?? 0}
                footer={`Typical wait ${formatMinutes(k?.avgWaitMinutes)}`}
                footerTone="success"
              />
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <StatCard
                title="Busiest right now"
                value={busiest && busiest.waitingCount ? busiest.name : 'All calm'}
                footer={
                  veryBusy.length
                    ? `Very busy · about ${formatMinutes(busiest.estimatedWaitMinutes)} wait`
                    : `All ${terms.services.toLowerCase()} running smoothly`
                }
                footerTone={veryBusy.length ? 'warning' : 'success'}
              />
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col xs={24} xl={15}>
              <Card
                title={`${terms.services} right now`}
                extra={<Typography.Text type="secondary">Busiest first</Typography.Text>}
                styles={{ body: { padding: 0 } }}
              >
                {sorted.map((s) => {
                  const load = queueLoad(s.estimatedWaitMinutes);
                  return (
                    <Flex
                      key={s.id}
                      align="center"
                      gap={16}
                      wrap
                      onClick={() => navigate(`/app/queues?service=${s.id}`)}
                      style={{ padding: '14px 20px', borderBottom: `1px solid ${token.colorBorderSecondary}`, cursor: 'pointer' }}
                    >
                      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                        <Flex align="center" gap={8}>
                          <Link to={`/app/queues?service=${s.id}`} style={{ fontWeight: 500 }}>
                            {s.name}
                          </Link>
                          <LoadTag load={load} />
                        </Flex>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {s.nowServing.length ? (
                            <>
                              Now serving <TokenCode code={s.nowServing[0].displayCode} size="sm" color={token.colorText} />
                              {s.nowServing[0].room && ` in ${s.nowServing[0].room}`}
                            </>
                          ) : (
                            'Nobody being served'
                          )}
                        </Typography.Text>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <Typography.Text strong style={{ fontSize: 18 }}>
                          {s.waitingCount}
                        </Typography.Text>
                        <Typography.Text type="secondary"> waiting</Typography.Text>
                        <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                          about {formatMinutes(s.estimatedWaitMinutes)}
                        </Typography.Text>
                      </div>
                      <ChevronRightIcon style={{ color: token.colorTextQuaternary }} />
                    </Flex>
                  );
                })}
              </Card>
            </Col>

            <Col xs={24} xl={9}>
              <Card title={`${terms.providers} today`} styles={{ body: { padding: 0 } }}>
                {analytics.byProvider.map((p) => (
                  <Flex
                    key={p.id}
                    align="center"
                    gap={12}
                    style={{ padding: '12px 20px', borderBottom: `1px solid ${token.colorBorderSecondary}` }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <PersonCell name={p.name} subtitle={p.service} size="small" />
                    </div>
                    <Badge status={p.busy ? 'processing' : 'success'} text={p.busy ? 'Busy' : 'Free'} />
                    <Typography.Text type="secondary" style={{ width: 70, textAlign: 'right', fontSize: 12 }}>
                      {p.served} seen
                    </Typography.Text>
                  </Flex>
                ))}
                <Flex justify="center" style={{ padding: 12 }}>
                  <Button type="link" onClick={() => navigate('/app/staff')}>
                    Manage staff
                  </Button>
                </Flex>
              </Card>
            </Col>
          </Row>

          <Card
            title="Arrivals today"
            style={{ marginTop: 16 }}
            extra={<Typography.Text type="secondary">People who joined a queue, by hour</Typography.Text>}
          >
            {/* The chart is a picture for sighted users; screen readers get the same numbers as a table. */}
            <figure style={{ margin: 0 }} aria-labelledby="arrivals-caption">
              <figcaption id="arrivals-caption" className="qless-sr-only">
                Bar chart of people who joined a queue each hour today. The same data follows as a table.
              </figcaption>
              <div style={{ height: 220 }} aria-hidden="true">
                <ResponsiveContainer>
                  <BarChart accessibilityLayer={false} data={analytics.hourly} margin={{ left: -20, right: 8, top: 8 }}>
                    <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
                    <XAxis
                      dataKey="hour"
                      tickFormatter={(h) => dayjs(h).format('h A')}
                      stroke={token.colorTextTertiary}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis allowDecimals={false} stroke={token.colorTextTertiary} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: token.colorFillQuaternary }}
                      labelFormatter={(h) => dayjs(h).format('h:00 – h:59 A')}
                      formatter={(v) => [`${v} people`, 'Arrived']}
                    />
                    <Bar
                      dataKey="issued"
                      fill={(mode === 'dark' ? chartColorsDark : chartColors)[0]}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    />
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
          </Card>
        </>
      )}
    </>
  );
}
