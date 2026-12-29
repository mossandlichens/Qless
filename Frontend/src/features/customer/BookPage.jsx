import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Col, Descriptions, Flex, Input, Modal, Row, Segmented, Skeleton, Tag, Typography, theme } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined, PhoneOutlined, PlusCircleOutlined, RightOutlined, SearchOutlined, TeamOutlined } from '@ant-design/icons';
import { EmptyState, HowItWorks, INDUSTRIES, PageHeader, ToneTag, TokenCode, formatMinutes, termsFor } from '../../design-system';
import { useBookToken, useMyTokens, useOrganizations } from './customerApi';

const ACTIVE = ['WAITING', 'CALLED', 'SERVING'];

function waitTone(token, minutes) {
  if (minutes <= 10) return token.colorSuccessText;
  if (minutes <= 30) return token.colorWarningText;
  return token.colorErrorText;
}

// One line per service: what it is, then the wait and the action, always in the same places.
function ServiceRow({ service, org, held, onBook }) {
  const { token } = theme.useToken();
  const wait = service.estimatedWaitMinutes;
  return (
    <div style={{ padding: '14px 0', borderTop: `1px solid ${token.colorBorderSecondary}` }}>
      <Typography.Text strong>{service.name}</Typography.Text>
      {service.description && (
        <Typography.Paragraph type="secondary" ellipsis style={{ margin: 0, fontSize: 12 }}>
          {service.description}
        </Typography.Paragraph>
      )}
      <Flex justify="space-between" align="center" gap={12} wrap style={{ marginTop: 10 }}>
        <Flex gap={12} align="center" wrap>
          <Typography.Text type="secondary" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
            <TeamOutlined /> {service.waitingCount} waiting
          </Typography.Text>
          <Typography.Text style={{ fontSize: 13, whiteSpace: 'nowrap', color: waitTone(token, wait) }}>
            <ClockCircleOutlined /> {wait < 1 ? 'No wait' : `about ${formatMinutes(wait)}`}
          </Typography.Text>
        </Flex>
        {held ? (
          <ToneTag tone="blue" style={{ marginInlineEnd: 0 }}>
            You hold {held.displayCode}
          </ToneTag>
        ) : (
          <Button icon={<PlusCircleOutlined />} onClick={() => onBook(service, org)}>
            Get token
          </Button>
        )}
      </Flex>
    </div>
  );
}

export default function BookPage() {
  const navigate = useNavigate();
  const [industry, setIndustry] = useState('ALL');
  const [q, setQ] = useState('');
  const [confirming, setConfirming] = useState(null);
  const { data: orgs, isLoading } = useOrganizations({ industry: industry === 'ALL' ? undefined : industry, q: q || undefined });
  const { data: mine = [] } = useMyTokens();
  const book = useBookToken();
  const active = mine.filter((t) => ACTIVE.includes(t.status));
  const heldFor = (serviceId) => active.find((t) => t.serviceId === serviceId);

  const onConfirm = () =>
    book.mutate(confirming.service.id, {
      onSuccess: (token) => {
        setConfirming(null);
        navigate(`/app/my-tokens/${token.id}`);
      },
    });

  return (
    <>
      <PageHeader icon={PlusCircleOutlined} title="Book a token" subtitle="See how long the wait is and save your place before you arrive." />
      <HowItWorks
        id="book"
        steps={[
          { title: 'Pick a place', text: 'Green times are short, red times are long.' },
          { title: 'Get a token', text: 'You get a number and your place in line.' },
          { title: 'Relax', text: "We'll tell you when you're almost up and when it's your turn." },
        ]}
      />

      {active.length > 0 && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          title={`You have ${active.length} active token${active.length > 1 ? 's' : ''}`}
          description={
            <Flex gap={8} wrap>
              {active.map((t) => (
                <Button
                  key={t.id}
                  size="small"
                  icon={<RightOutlined />}
                  iconPlacement="end"
                  style={{ height: 'auto', maxWidth: '100%', whiteSpace: 'normal', textAlign: 'left' }}
                  onClick={() => navigate(`/app/my-tokens/${t.id}`)}
                >
                  {t.displayCode} · {t.service.name} · {t.status === 'WAITING' ? `#${t.position} in line` : t.status.toLowerCase()}
                </Button>
              ))}
            </Flex>
          }
        />
      )}

      <Flex gap={12} wrap style={{ marginBottom: 16 }}>
        <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
          <Segmented
            value={industry}
            onChange={setIndustry}
            options={[
              { value: 'ALL', label: 'All places' },
              ...['HEALTHCARE', 'SALON', 'SERVICE_CENTER', 'BANK'].map((k) => {
                const { label, icon: Icon } = INDUSTRIES[k];
                return { value: k, label, icon: <Icon /> };
              }),
            ]}
          />
        </div>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          aria-label="Search places and services"
          placeholder="Search a place, service or area"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ width: 300, maxWidth: '100%', marginInlineStart: 'auto' }}
        />
      </Flex>

      {isLoading ? (
        <Skeleton active />
      ) : orgs?.length ? (
        <Row gutter={[16, 16]}>
          {orgs.map((org) => {
            const { icon: Icon, label } = termsFor(org.industry);
            return (
              <Col key={org.id} xs={24} xl={12}>
                <Card style={{ height: '100%' }}>
                  <Flex gap={14} align="flex-start" style={{ marginBottom: 8 }}>
                    <Flex align="center" justify="center" style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--ant-color-primary-bg)', color: 'var(--ant-color-primary)', fontSize: 20, flexShrink: 0 }}>
                      <Icon />
                    </Flex>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Flex justify="space-between" gap={8} wrap>
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          {org.name}
                        </Typography.Title>
                        <Tag>{label}</Tag>
                      </Flex>
                      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                        <EnvironmentOutlined /> {org.address}
                      </Typography.Text>
                      {org.phone && (
                        <Typography.Text type="secondary" style={{ fontSize: 13, display: 'block' }}>
                          <PhoneOutlined /> {org.phone}
                        </Typography.Text>
                      )}
                    </div>
                  </Flex>
                  {org.services.map((s) => (
                    <ServiceRow key={s.id} service={s} org={org} held={heldFor(s.id)} onBook={(service) => setConfirming({ service, org })} />
                  ))}
                </Card>
              </Col>
            );
          })}
        </Row>
      ) : (
        <Card>
          <EmptyState title="No places match your search" description="Try another name or category." />
        </Card>
      )}

      <Modal
        open={!!confirming}
        title="Confirm your token"
        okText="Book token"
        okButtonProps={{ icon: <PlusCircleOutlined /> }}
        confirmLoading={book.isPending}
        onOk={onConfirm}
        onCancel={() => setConfirming(null)}
        destroyOnHidden
      >
        {confirming && (
          <>
            <Descriptions column={1} bordered size="small" style={{ marginTop: 16 }}>
              <Descriptions.Item label="Place">{confirming.org.name}</Descriptions.Item>
              <Descriptions.Item label={termsFor(confirming.org.industry).service}>{confirming.service.name}</Descriptions.Item>
              <Descriptions.Item label="People ahead">{confirming.service.waitingCount}</Descriptions.Item>
              <Descriptions.Item label="Estimated wait">{confirming.service.estimatedWaitMinutes < 1 ? 'No wait' : `about ${formatMinutes(confirming.service.estimatedWaitMinutes)}`}</Descriptions.Item>
              <Descriptions.Item label="Your ticket">
                <TokenCode code={`${confirming.service.prefix}-···`} size="sm" />
              </Descriptions.Item>
            </Descriptions>
            <Typography.Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
              We'll notify you when you're close and again when it's your turn. You can cancel any time before you're called.
            </Typography.Paragraph>
          </>
        )}
      </Modal>
    </>
  );
}
