import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { App, Button, Card, Col, Descriptions, Divider, Flex, Input, Result, Row, Skeleton, Space, Statistic, Tag, Typography, theme } from 'antd';
import {
  CheckOutlined,
  CloseCircleOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  PlayCircleOutlined,
  SaveOutlined,
  ShareAltOutlined,
  SolutionOutlined,
  SoundOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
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

function CurrentToken({ token, service }) {
  const { token: t } = theme.useToken();
  const terms = useTerms();
  const { modal } = App.useApp();
  const now = useNow();
  const status = useUpdateStatus();
  const recall = useRecall();
  const saveNotes = useSaveNotes();
  const [notes, setNotes] = useState(token.notes ?? '');
  const [transferOpen, setTransferOpen] = useState(false);
  const set = (s) => status.mutate({ id: token.id, status: s, ...(notes !== (token.notes ?? '') && { notes }) });
  const since = token.status === 'SERVING' ? token.servedAt : token.calledAt;

  return (
    <Card
      style={{ borderColor: token.status === 'CALLED' ? t.colorWarningBorder : t.colorPrimaryBorder, borderWidth: 2 }}
      title={
        <Flex align="center" gap={8}>
          {token.status === 'CALLED' ? <SoundOutlined aria-hidden style={{ color: t.colorWarningText }} /> : <SolutionOutlined aria-hidden style={{ color: t.colorPrimary }} />}
          {token.status === 'CALLED' ? `Waiting for ${terms.customer.toLowerCase()} to arrive` : `${terms.visit} in progress`}
        </Flex>
      }
      extra={<StatusTag status={token.status} />}
    >
      <Row gutter={[24, 24]} align="middle">
        <Col xs={24} md={10} style={{ textAlign: 'center' }}>
          <TokenCode code={token.displayCode} size="xl" color={token.status === 'CALLED' ? t.colorWarningText : undefined} />
          <div style={{ marginTop: 12 }}>
            <Statistic title={token.status === 'CALLED' ? 'Since called' : 'Duration'} value={clock(since, now)} styles={{ content: { fontFamily: 'var(--ant-font-family-code)' } }} />
          </div>
        </Col>
        <Col xs={24} md={14}>
          <PersonCell name={token.customerName} subtitle={token.customerPhone ? <><PhoneOutlined /> {token.customerPhone}</> : 'No phone on file'} size={48} />
          <Space wrap style={{ marginTop: 12 }}>
            <SourceTag source={token.source} />
            <PriorityTag priority={token.priority} />
          </Space>
          <Descriptions size="small" column={1} style={{ marginTop: 16 }}>
            <Descriptions.Item label="Issued">{formatTime(token.createdAt)}</Descriptions.Item>
            <Descriptions.Item label="Waited">{formatMinutes(dayjs(token.calledAt).diff(token.createdAt, 'minute', true))}</Descriptions.Item>
            <Descriptions.Item label={terms.service}>{service.name}</Descriptions.Item>
          </Descriptions>
        </Col>
      </Row>

      <Divider />
      <Typography.Text strong>Notes</Typography.Text>
      <Input.TextArea
        aria-label="Notes"
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        maxLength={1000}
        placeholder={`Private notes about this ${terms.visit.toLowerCase()} (visible to staff only)`}
        style={{ marginTop: 8 }}
      />
      <Flex justify="flex-end" style={{ marginTop: 8 }}>
        <Button size="small" icon={<SaveOutlined />} disabled={notes === (token.notes ?? '')} loading={saveNotes.isPending} onClick={() => saveNotes.mutate({ id: token.id, notes })}>
          Save notes
        </Button>
      </Flex>

      <Divider />
      <Flex gap={8} wrap justify="space-between">
        <Space wrap>
          {token.status === 'CALLED' && (
            <>
              <Button type="primary" size="large" icon={<PlayCircleOutlined />} loading={status.isPending} onClick={() => set('SERVING')}>
                Start {terms.visit.toLowerCase()}
              </Button>
              <Button size="large" icon={<SoundOutlined />} loading={recall.isPending} onClick={() => recall.mutate(token.id)}>
                Call again
              </Button>
            </>
          )}
          {token.status === 'SERVING' && (
            <Button type="primary" size="large" icon={<CheckOutlined />} loading={status.isPending} onClick={() => set('COMPLETED')}>
              Complete
            </Button>
          )}
          <Button size="large" icon={<ShareAltOutlined />} onClick={() => setTransferOpen(true)}>
            Refer
          </Button>
        </Space>
        {token.status === 'CALLED' && (
          <Button
            size="large"
            danger
            icon={<CloseCircleOutlined />}
            onClick={() =>
              modal.confirm({
                title: `Mark ${token.displayCode} as missed?`,
                content: `${token.customerName} did not respond. You can then call the next person.`,
                okText: 'Mark as missed',
                okButtonProps: { danger: true },
                onOk: () => set('NO_SHOW'),
              })
            }
          >
            Missed
          </Button>
        )}
      </Flex>
      <TransferModal token={token} open={transferOpen} onClose={() => setTransferOpen(false)} />
    </Card>
  );
}

export default function ProviderQueuePage() {
  const user = useSelector(selectUser);
  const terms = useTerms();
  const { token: t } = theme.useToken();
  const { data, isLoading } = useManage(user.serviceId);
  const callNext = useCallNext();
  const now = useNow(30_000);

  if (!user.serviceId) {
    return <Result status="info" title={`You're not assigned to a ${terms.service.toLowerCase()} yet`} subTitle="Ask your administrator to assign you." />;
  }
  if (isLoading || !data) return <Skeleton active />;

  const waiting = data.active.filter((x) => x.status === 'WAITING');
  const mine = data.finished.filter((x) => x.providerId === user.id);
  const myCompleted = mine.filter((x) => x.status === 'COMPLETED');

  return (
    <>
      <PageHeader
        icon={SolutionOutlined}
        title="My queue"
        subtitle={
          <Space split="·" wrap>
            <span>{data.service.name}</span>
            {user.room && (
              <span>
                <EnvironmentOutlined /> {user.room}
              </span>
            )}
          </Space>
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

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          {data.myCurrent ? (
            <CurrentToken key={data.myCurrent.id} token={data.myCurrent} service={data.service} />
          ) : (
            <Card style={{ textAlign: 'center' }} styles={{ body: { padding: '48px 24px' } }}>
              <Flex vertical align="center" gap={16}>
                <Flex align="center" justify="center" style={{ width: 72, height: 72, borderRadius: '50%', background: t.colorPrimaryBg, color: t.colorPrimary, fontSize: 30 }}>
                  <SoundOutlined />
                </Flex>
                <div>
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    Ready for the next {terms.customer.toLowerCase()}?
                  </Typography.Title>
                  <Typography.Text type="secondary">
                    {waiting.length ? `${waiting.length} waiting · next is ${waiting[0].displayCode}` : 'Nobody is waiting right now.'}
                  </Typography.Text>
                </div>
                <Button type="primary" size="large" icon={<SoundOutlined />} disabled={!waiting.length} loading={callNext.isPending} onClick={() => callNext.mutate(user.serviceId)}>
                  Call next {terms.customer.toLowerCase()}
                </Button>
              </Flex>
            </Card>
          )}

          <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0, textAlign: 'center' }}>
            You've seen {myCompleted.length} {myCompleted.length === 1 ? terms.customer.toLowerCase() : terms.customers.toLowerCase()} today
            {myCompleted.length > 0 &&
              ` · about ${formatMinutes(myCompleted.reduce((n, x) => n + dayjs(x.completedAt).diff(x.servedAt ?? x.calledAt, 'minute', true), 0) / myCompleted.length)} each`}
          </Typography.Paragraph>
        </Col>

        <Col xs={24} xl={8}>
          <Card title="Up next" extra={<Tag>{waiting.length}</Tag>} styles={{ body: { padding: 0 } }}>
            {waiting.length ? (
              waiting.slice(0, 8).map((x, i) => (
                <Flex key={x.id} align="center" gap={12} style={{ padding: '12px 16px', borderBottom: `1px solid ${t.colorBorderSecondary}` }}>
                  <Typography.Text type="secondary" style={{ width: 18 }}>
                    {i + 1}
                  </Typography.Text>
                  <TokenCode code={x.displayCode} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Typography.Text ellipsis style={{ display: 'block' }}>
                      {x.customerName}
                    </Typography.Text>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      waiting {formatMinutes((now - new Date(x.createdAt)) / 60_000)}
                    </Typography.Text>
                  </div>
                  <PriorityTag priority={x.priority} />
                </Flex>
              ))
            ) : (
              <EmptyState title="Nobody waiting" />
            )}
          </Card>

          <Card title="You recently finished" style={{ marginTop: 16 }} styles={{ body: { padding: 0 } }}>
            {mine.length ? (
              mine.slice(0, 5).map((x) => (
                <Flex key={x.id} align="center" justify="space-between" gap={12} style={{ padding: '10px 16px', borderBottom: `1px solid ${t.colorBorderSecondary}` }}>
                  <Space>
                    <TokenCode code={x.displayCode} size="sm" color={t.colorTextSecondary} />
                    <Typography.Text>{x.customerName}</Typography.Text>
                  </Space>
                  <StatusTag status={x.status} />
                </Flex>
              ))
            ) : (
              <EmptyState title="Nothing yet today" />
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
