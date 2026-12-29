import { useNavigate } from 'react-router-dom';
import { Button, Card, Col, Flex, Progress, Row, Skeleton, Table, Typography } from 'antd';
import { ClockCircleOutlined, PlusCircleOutlined, RightOutlined, TagsOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { EmptyState, PageHeader, SectionTabs, StatusTag, TokenCode, formatMinutes, termsFor } from '../../design-system';
import { useMyTokens } from './customerApi';

const ACTIVE = ['WAITING', 'CALLED', 'SERVING'];

function ActiveTokenCard({ token }) {
  const navigate = useNavigate();
  const terms = termsFor(token.service.organization.industry);
  return (
    <Card hoverable onClick={() => navigate(`/app/my-tokens/${token.id}`)} style={{ height: '100%' }}>
      <Flex justify="space-between" align="flex-start" gap={12}>
        <div>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {token.service.organization.name}
          </Typography.Text>
          <Typography.Title level={5} style={{ margin: '2px 0 12px' }}>
            {token.service.name}
          </Typography.Title>
          <TokenCode code={token.displayCode} size="lg" />
        </div>
        <StatusTag status={token.status} />
      </Flex>
      {token.status === 'WAITING' ? (
        <>
          <Flex gap={24} style={{ marginTop: 16 }}>
            <div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Position
              </Typography.Text>
              <div style={{ fontWeight: 600, fontSize: 18 }}>#{token.position}</div>
            </div>
            <div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                <ClockCircleOutlined /> Est. wait
              </Typography.Text>
              <div style={{ fontWeight: 600, fontSize: 18 }}>{formatMinutes(token.estimatedWaitMinutes)}</div>
            </div>
          </Flex>
          <Progress
            percent={Math.round(100 / token.position)}
            showInfo={false}
            size="small"
            style={{ marginTop: 8 }}
            aria-label={`${token.displayCode}: position ${token.position} in line`}
          />
        </>
      ) : (
        <Typography.Paragraph strong style={{ marginTop: 16, marginBottom: 0 }}>
          {token.status === 'CALLED'
            ? `Please proceed${token.provider?.room ? ` to ${token.provider.room}` : ''}`
            : `Your ${terms.visit.toLowerCase()} is in progress`}
        </Typography.Paragraph>
      )}
      <Flex justify="flex-end" style={{ marginTop: 8 }}>
        <Button type="link" size="small" style={{ paddingInline: 0 }}>
          Track live <RightOutlined />
        </Button>
      </Flex>
    </Card>
  );
}

export default function MyTokensPage() {
  const navigate = useNavigate();
  const { data = [], isLoading } = useMyTokens();
  const active = data.filter((t) => ACTIVE.includes(t.status));
  const past = data.filter((t) => !ACTIVE.includes(t.status));

  if (isLoading) return <Skeleton active />;

  return (
    <>
      <PageHeader
        icon={TagsOutlined}
        title="My tokens"
        subtitle="Track active tokens live and review your visit history."
        extra={
          <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => navigate('/app/book')}>
            Book a token
          </Button>
        }
      />
      <SectionTabs
        label="Which tokens"
        items={[
          {
            key: 'active',
            label: `Active (${active.length})`,
            children: active.length ? (
              <Row gutter={[16, 16]}>
                {active.map((t) => (
                  <Col key={t.id} xs={24} md={12} xl={8}>
                    <ActiveTokenCard token={t} />
                  </Col>
                ))}
              </Row>
            ) : (
              <Card>
                <EmptyState
                  title="No active tokens"
                  description="Book a token and track your place in line from anywhere."
                  action={
                    <Button type="primary" icon={<PlusCircleOutlined />} onClick={() => navigate('/app/book')}>
                      Book a token
                    </Button>
                  }
                />
              </Card>
            ),
          },
          {
            key: 'history',
            label: `History (${past.length})`,
            children: (
              <Card styles={{ body: { padding: 0 } }}>
                <Table
                  rowKey="id"
                  dataSource={past}
                  pagination={{ pageSize: 10, showSizeChanger: false }}
                  scroll={{ x: 'max-content' }}
                  onRow={(t) => ({ onClick: () => navigate(`/app/my-tokens/${t.id}`), style: { cursor: 'pointer' } })}
                  locale={{ emptyText: <EmptyState title="No past visits yet" /> }}
                  columns={[
                    { title: 'Token', dataIndex: 'displayCode', render: (c) => <TokenCode code={c} size="sm" /> },
                    { title: 'Place', key: 'place', render: (_, t) => t.service.organization.name },
                    { title: 'Service', dataIndex: ['service', 'name'] },
                    { title: 'Date', dataIndex: 'createdAt', render: (d) => dayjs(d).format('MMM D, YYYY · h:mm A') },
                    { title: 'Status', dataIndex: 'status', render: (s) => <StatusTag status={s} /> },
                  ]}
                />
              </Card>
            ),
          },
        ]}
      />
    </>
  );
}
