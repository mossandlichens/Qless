import { useMemo, useState } from 'react';
import { Button, Card, Flex, Input, Select, Table, Typography } from 'antd';
import { ProfileOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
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

export default function TodayTokensPage() {
  const terms = useTerms();
  const [q, setQ] = useState('');
  const [serviceId, setServiceId] = useState();
  const [status, setStatus] = useState();
  const [selectedId, setSelectedId] = useState(null);
  const { data: services = [] } = useServices();
  const { data: tokens = [], isLoading, isFetching } = useTodayTokens({ q: q || undefined, serviceId, status });
  const selected = useMemo(() => tokens.find((t) => t.id === selectedId) ?? null, [tokens, selectedId]);

  const columns = [
    {
      title: 'Token',
      dataIndex: 'displayCode',
      width: 130,
      render: (code, t) => (
        <Flex vertical gap={4} align="flex-start">
          <Button type="link" style={{ padding: 0, height: 'auto' }} onClick={() => setSelectedId(t.id)} aria-label={`${code} details`}>
            <TokenCode code={code} size="sm" />
          </Button>
          <PriorityTag priority={t.priority} />
        </Flex>
      ),
      sorter: (a, b) => a.displayCode.localeCompare(b.displayCode),
    },
    { title: terms.customer, key: 'customer', render: (_, t) => <PersonCell name={t.customerName} subtitle={t.customerPhone} size="small" /> },
    { title: terms.service, dataIndex: ['service', 'name'], responsive: ['md'] },
    { title: 'Status', dataIndex: 'status', render: (s) => <StatusTag status={s} /> },
    {
      title: terms.provider,
      key: 'provider',
      responsive: ['xl'],
      render: (_, t) =>
        t.provider ? (
          <div>
            <Typography.Text>{t.provider.name}</Typography.Text>
            <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
              {t.provider.room}
            </Typography.Text>
          </div>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
    {
      title: 'Issued',
      dataIndex: 'createdAt',
      sorter: (a, b) => dayjs(a.createdAt) - dayjs(b.createdAt),
      responsive: ['sm'],
      render: (d, t) => (
        <div>
          <Typography.Text>{formatTime(d)}</Typography.Text>
          <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
            {t.calledAt ? 'waited' : 'waiting'} {formatMinutes(dayjs(t.calledAt ?? undefined).diff(d, 'minute', true))}
          </Typography.Text>
        </div>
      ),
    },
    { title: '', key: 'actions', align: 'right', render: (_, t) => <TokenActions token={t} /> },
  ];

  return (
    <>
      <PageHeader icon={ProfileOutlined} title="Find a token" subtitle="Search today's tokens by number, name or phone." />
      <Card styles={{ body: { padding: 0 } }}>
        <Flex gap={12} wrap style={{ padding: 16 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            aria-label="Search tokens"
            placeholder="Search token, name or phone"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ width: 280, maxWidth: '100%' }}
          />
          <Select
            allowClear
            aria-label={`Filter by ${terms.service.toLowerCase()}`}
            placeholder={`All ${terms.services.toLowerCase()}`}
            value={serviceId}
            onChange={setServiceId}
            options={services.map((s) => ({ value: s.id, label: s.name }))}
            style={{ width: 220 }}
          />
          <Select
            allowClear
            aria-label="Filter by status"
            placeholder="Any status"
            value={status}
            onChange={setStatus}
            options={Object.entries(tokenStatus).map(([value, { label }]) => ({ value, label }))}
            style={{ width: 160 }}
          />
          <Typography.Text type="secondary" style={{ marginInlineStart: 'auto', alignSelf: 'center' }}>
            {tokens.length} tokens
          </Typography.Text>
        </Flex>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={tokens}
          loading={isLoading || (isFetching && !tokens.length)}
          pagination={{ pageSize: 15, showSizeChanger: false, placement: ['bottomCenter'] }}
          onRow={(t) => ({ onClick: () => setSelectedId(t.id), style: { cursor: 'pointer' } })}
          locale={{ emptyText: <EmptyState title="No tokens match" description="Try a different search or filter." /> }}
          scroll={{ x: 'max-content' }}
        />
      </Card>
      <TokenDrawer token={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
