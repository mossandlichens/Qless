import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Collapse, Flex, Segmented, Skeleton, Table, Typography } from 'antd';
import { ListOrderedIcon, MegaphoneIcon } from '../../design-system/icons';
import dayjs from 'dayjs';
import {
  EmptyState,
  HowItWorks,
  PageHeader,
  PersonCell,
  PriorityTag,
  StatusTag,
  TokenCode,
  ToneTag,
  formatMinutes,
  formatTime,
  useTerms,
} from '../../design-system';
import { useCallNext, useManage, useOverview } from './queueApi';
import TokenActions from './TokenActions';
import TokenDrawer from './TokenDrawer';

export default function QueuesPage() {
  const terms = useTerms();
  const [params, setParams] = useSearchParams();
  const { data: overview, isLoading: loadingOverview } = useOverview();
  const serviceId = params.get('service') ?? overview?.[0]?.id;
  const { data, isLoading } = useManage(serviceId);
  const callNext = useCallNext();
  const [selectedId, setSelectedId] = useState(null);
  const all = useMemo(() => [...(data?.active ?? []), ...(data?.finished ?? [])], [data]);
  const selected = all.find((t) => t.id === selectedId);

  const position = (t) => (data?.active ?? []).filter((x) => x.status === 'WAITING').indexOf(t) + 1;

  const columns = [
    {
      title: '#',
      key: 'pos',
      width: 56,
      render: (_, t) => (t.status === 'WAITING' ? <Typography.Text type="secondary">{position(t)}</Typography.Text> : <Badge status="processing" />),
    },
    {
      title: 'Token',
      dataIndex: 'displayCode',
      width: 110,
      render: (c, t) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => setSelectedId(t.id)} aria-label={`${c} details`}>
          <TokenCode code={c} size="sm" />
        </Button>
      ),
    },
    {
      title: terms.customer,
      key: 'customer',
      render: (_, t) => (
        <Flex align="center" gap={8} wrap>
          <PersonCell name={t.customerName} subtitle={t.customerPhone} size="small" />
          <PriorityTag priority={t.priority} />
        </Flex>
      ),
    },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusTag status={s} /> },
    {
      title: 'Waited',
      key: 'wait',
      responsive: ['sm'],
      render: (_, t) => formatMinutes(dayjs(t.calledAt ?? undefined).diff(t.createdAt, 'minute', true)),
    },
    { title: '', key: 'actions', align: 'right', render: (_, t) => <TokenActions token={t} /> },
  ];

  const finishedColumns = [
    {
      title: 'Token',
      dataIndex: 'displayCode',
      render: (c, t) => (
        <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => setSelectedId(t.id)} aria-label={`${c} details`}>
          <TokenCode code={c} size="sm" />
        </Button>
      ),
    },
    { title: terms.customer, dataIndex: 'customerName' },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusTag status={s} /> },
    { title: terms.provider, dataIndex: ['provider', 'name'], render: (n) => n ?? '—', responsive: ['md'] },
    { title: 'Finished', key: 'at', render: (_, t) => formatTime(t.completedAt ?? t.updatedAt) },
  ];

  if (loadingOverview) return <Skeleton active />;
  if (!overview?.length) return <EmptyState title={`No ${terms.services.toLowerCase()} to manage`} />;

  return (
    <>
      <PageHeader
        icon={ListOrderedIcon}
        title="Queues"
        subtitle={`Pick a ${terms.service.toLowerCase()} to see who is waiting and call the next person.`}
      />
      <HowItWorks
        id="queues"
        steps={[
          { title: 'Call next', text: 'The next person is notified and shown on the display screen.' },
          { title: 'Start', text: 'Press Start when they arrive.' },
          { title: 'Complete', text: 'Press Complete when you are done. Use ⋯ for more options.' },
        ]}
      />

      <div style={{ overflowX: 'auto', marginBottom: 16 }}>
        <Segmented
          value={serviceId}
          onChange={(v) => setParams({ service: v })}
          options={overview.map((s) => ({
            value: s.id,
            label: (
              <Flex align="center" gap={8}>
                {s.name}
                {/* Waiting count as a secondary badge, like TaskFlow's column counts. */}
                <ToneTag tone="neutral" style={{ marginInlineEnd: 0 }}>
                  {s.waitingCount}
                </ToneTag>
              </Flex>
            ),
          }))}
        />
      </div>

      {isLoading || !data ? (
        <Skeleton active />
      ) : (
        <Flex vertical gap={16}>

          <Card
            title={
              <Flex vertical style={{ padding: '8px 0' }}>
                <span>{data.service.name}</span>
                <Typography.Text type="secondary" style={{ fontWeight: 400, fontSize: 12 }}>
                  {data.waitingCount} waiting · about {formatMinutes(data.estimatedWaitMinutes)} · {data.completedCount} finished today
                </Typography.Text>
              </Flex>
            }
            extra={
              <Button type="primary" icon={<MegaphoneIcon />} disabled={!data.waitingCount} loading={callNext.isPending} onClick={() => callNext.mutate(serviceId)}>
                Call next
              </Button>
            }
            styles={{ body: { padding: 0 } }}
          >
            <Table
              rowKey="id"
              columns={columns}
              dataSource={data.active}
              pagination={false}
              onRow={(t) => ({ onClick: () => setSelectedId(t.id), style: { cursor: 'pointer' } })}
              locale={{ emptyText: <EmptyState title="Queue is clear" description="New tokens will appear here instantly." /> }}
              scroll={{ x: 'max-content' }}
            />
          </Card>

          <Card styles={{ body: { padding: 0 } }}>
            <Collapse
              ghost
              items={[
              {
                key: 'finished',
                label: `Already finished today (${data.finished.length})`,
                children: (
                  <Table
                    rowKey="id"
                    size="small"
                    columns={finishedColumns}
                    dataSource={data.finished}
                    pagination={{ pageSize: 10, showSizeChanger: false }}
                    onRow={(t) => ({ onClick: () => setSelectedId(t.id), style: { cursor: 'pointer' } })}
                    scroll={{ x: 'max-content' }}
                  />
                ),
              },
            ]}
            />
          </Card>
        </Flex>
      )}
      <TokenDrawer token={selected ? { ...selected, service: data?.service } : null} onClose={() => setSelectedId(null)} />
    </>
  );
}
