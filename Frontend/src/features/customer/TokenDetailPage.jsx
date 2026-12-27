import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, Col, Descriptions, Flex, Popconfirm, Progress, Result, Row, Skeleton, Steps, Typography, theme } from 'antd';
import { ArrowLeftOutlined, EnvironmentOutlined, StopOutlined } from '@ant-design/icons';
import {
  LiveBadge,
  SourceTag,
  StatusTag,
  TokenCode,
  formatMinutes,
  formatTime,
  termsFor,
} from '../../design-system';
import { errorMessage } from '../../lib/api';
import { useCancelToken, usePublicBoard, useToken } from './customerApi';

const STEP = { WAITING: 1, CALLED: 2, SERVING: 2, COMPLETED: 3 };

export default function TokenDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token: t } = theme.useToken();
  const { data: token, isLoading, isError, error } = useToken(id);
  const { data: board } = usePublicBoard(token?.service.organizationId);
  const cancel = useCancelToken();

  if (isLoading) return <Skeleton active />;
  if (isError) return <Result status="404" title="Token not found" subTitle={errorMessage(error)} />;

  const terms = termsFor(token.service.organization.industry);
  const serviceBoard = board?.services.find((s) => s.id === token.serviceId);
  const ended = ['CANCELLED', 'NO_SHOW', 'TRANSFERRED'].includes(token.status);
  const waiting = token.status === 'WAITING';

  return (
    <>
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/app/my-tokens')} style={{ marginBottom: 12, paddingInline: 4 }}>
        My tokens
      </Button>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            style={token.status === 'CALLED' ? { borderColor: t.colorWarning, borderWidth: 2 } : undefined}
            styles={{ body: { padding: 32, textAlign: 'center' } }}
          >
            <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
              <StatusTag status={token.status} />
              {!ended && token.status !== 'COMPLETED' && <LiveBadge />}
            </Flex>
            <Typography.Text type="secondary">{token.service.organization.name}</Typography.Text>
            <Typography.Title level={4} style={{ margin: '4px 0 20px' }}>
              {token.service.name}
            </Typography.Title>
            <TokenCode code={token.displayCode} size="xl" color={token.status === 'CALLED' ? t.colorWarningText : undefined} />

            {token.status === 'CALLED' && (
              <Alert
                type="warning"
                showIcon
                icon={<EnvironmentOutlined />}
                style={{ marginTop: 24, textAlign: 'left' }}
                title="It's your turn"
                description={`Please proceed to ${token.provider?.room ?? `the ${token.service.name} desk`}${token.provider ? ` — ${token.provider.name}` : ''}.`}
              />
            )}

            {waiting && (
              <>
                <Row gutter={12} style={{ marginTop: 28 }}>
                  {[
                    ['Your position', `#${token.position}`],
                    ['Estimated wait', formatMinutes(token.estimatedWaitMinutes)],
                    ['Now serving', serviceBoard?.nowServing.map((n) => n.displayCode).join(', ') || '—'],
                  ].map(([label, value]) => (
                    <Col span={8} key={label}>
                      <div style={{ background: t.colorFillQuaternary, borderRadius: t.borderRadiusLG, padding: '12px 8px' }}>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {label}
                        </Typography.Text>
                        <div style={{ fontSize: 20, fontWeight: 600, marginTop: 2 }}>{value}</div>
                      </div>
                    </Col>
                  ))}
                </Row>
                <Progress
                  percent={Math.round(100 / token.position)}
                  showInfo={false}
                  style={{ marginTop: 20 }}
                  aria-label={`Position ${token.position} in line`}
                />
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  We'll notify you when you're #2 and again when you're called.
                </Typography.Text>
              </>
            )}

            {token.status === 'SERVING' && (
              <Alert
                type="info"
                showIcon
                style={{ marginTop: 24, textAlign: 'left' }}
                title={`Your ${terms.visit.toLowerCase()} is in progress`}
                description={token.provider ? `With ${token.provider.name}${token.provider.room ? ` · ${token.provider.room}` : ''}.` : undefined}
              />
            )}

            {token.status === 'COMPLETED' && (
              <Result status="success" title="All done" subTitle={`Thanks for visiting ${token.service.organization.name}.`} style={{ padding: '24px 0 0' }} />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Flex vertical gap={16}>
            <Card title="Progress">
              <Steps
                orientation="vertical"
                size="small"
                status={ended ? 'error' : undefined}
                current={ended ? 1 : STEP[token.status]}
                items={[
                  { title: `Booked · ${formatTime(token.createdAt)}` },
                  { title: ended ? { CANCELLED: 'Cancelled', NO_SHOW: 'Missed', TRANSFERRED: 'Referred elsewhere' }[token.status] : 'Waiting in line' },
                  { title: token.calledAt ? `Called · ${formatTime(token.calledAt)}` : 'Your turn' },
                  { title: token.completedAt && token.status === 'COMPLETED' ? `Completed · ${formatTime(token.completedAt)}` : 'Completed' },
                ]}
              />
            </Card>
            <Card title="Details">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Address">{token.service.organization.address}</Descriptions.Item>
                <Descriptions.Item label="Booked via">
                  <SourceTag source={token.source} />
                </Descriptions.Item>
                {token.provider && (
                  <Descriptions.Item label={terms.provider}>
                    {token.provider.name}
                    {token.provider.room && ` · ${token.provider.room}`}
                  </Descriptions.Item>
                )}
              </Descriptions>
              {waiting && (
                <Popconfirm
                  title="Cancel this token?"
                  description="You'll lose your place in line."
                  okText="Cancel token"
                  okButtonProps={{ danger: true }}
                  cancelText="Keep it"
                  onConfirm={() => cancel.mutate(token.id)}
                >
                  <Button danger block icon={<StopOutlined />} loading={cancel.isPending} style={{ marginTop: 16 }}>
                    Cancel token
                  </Button>
                </Popconfirm>
              )}
            </Card>
          </Flex>
        </Col>
      </Row>
    </>
  );
}
