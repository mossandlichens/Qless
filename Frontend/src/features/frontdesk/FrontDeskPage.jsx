import { useState } from 'react';
import { Button, Card, Col, Drawer, Flex, Form, Grid, Input, Row, Select, Skeleton, Switch, Typography } from 'antd';
import { DesktopOutlined, IdcardOutlined, PhoneOutlined, PlusOutlined, UserOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { EmptyState, HowItWorks, PageHeader, formatMinutes, useTerms } from '../../design-system';
import { useOverview, useWalkIn } from '../queues/queueApi';
import ServiceQueueCard from './ServiceQueueCard';
import TicketModal from './TicketModal';

// Walk-in form in a flyout, opened from the page header.
function WalkInDrawer({ open, onClose, services, onIssued }) {
  const [form] = Form.useForm();
  const terms = useTerms();
  const walkIn = useWalkIn();
  const screens = Grid.useBreakpoint();

  const onFinish = (values) =>
    walkIn.mutate(values, {
      onSuccess: (token) => {
        form.resetFields();
        onIssued(token);
      },
    });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size={screens.sm ? 440 : '100%'}
      title="Issue walk-in token"
      footer={
        <Flex justify="flex-end" gap={8}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" icon={<IdcardOutlined />} loading={walkIn.isPending} onClick={() => form.submit()}>
            Issue token
          </Button>
        </Flex>
      }
    >
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ priority: false }}>
        <Form.Item name="serviceId" label={terms.service} rules={[{ required: true, message: `Choose a ${terms.service.toLowerCase()}` }]}>
          <Select
            size="large"
            placeholder={`Select ${terms.service.toLowerCase()}`}
            showSearch={{ optionFilterProp: 'title' }}
            options={services.map((s) => ({
              value: s.id,
              title: s.name,
              label: (
                <Flex justify="space-between" gap={8}>
                  <span>{s.name}</span>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {s.waitingCount} waiting · {formatMinutes(s.estimatedWaitMinutes)}
                  </Typography.Text>
                </Flex>
              ),
            }))}
          />
        </Form.Item>
        <Form.Item name="customerName" label={`${terms.customer} name`} rules={[{ required: true, min: 2, message: 'Enter a name' }]}>
          <Input size="large" prefix={<UserOutlined />} placeholder="Full name" autoComplete="off" />
        </Form.Item>
        <Form.Item name="customerPhone" label="Phone number">
          <Input size="large" prefix={<PhoneOutlined />} placeholder="+1 (555) 123-4567" autoComplete="off" />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0 }}>
          <Flex align="center" gap={12}>
            <Form.Item name="priority" valuePropName="checked" noStyle>
              <Switch aria-label="Priority" />
            </Form.Item>
            <div>
              <Typography.Text strong>Priority</Typography.Text>
              <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                Serve first: seniors, pregnancy, emergencies
              </Typography.Text>
            </div>
          </Flex>
        </Form.Item>
        {/* Lets Enter submit from any field. */}
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </Form>
    </Drawer>
  );
}

export default function FrontDeskPage() {
  const terms = useTerms();
  const orgId = useSelector((s) => s.auth.user?.organizationId);
  const { data: services, isLoading } = useOverview();
  const [issued, setIssued] = useState(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const sum = (k) => (services ?? []).reduce((s, x) => s + (typeof k === 'function' ? k(x) : x[k]), 0);

  return (
    <>
      <PageHeader
        icon={IdcardOutlined}
        title="Front desk"
        subtitle={
          isLoading
            ? `Give walk-in ${terms.customers.toLowerCase()} a token and keep queues moving.`
            : `${sum('waitingCount')} people waiting · ${sum((s) => s.nowServing.length)} being served right now`
        }
        extra={
          <Flex gap={8} wrap>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setWalkInOpen(true)}>
              Issue walk-in token
            </Button>
            <Button icon={<DesktopOutlined />} onClick={() => window.open(`${import.meta.env.BASE_URL}display/${orgId}`, '_blank', 'noopener')}>
              Open display screen
            </Button>
          </Flex>
        }
      />

      <HowItWorks
        id="front-desk"
        steps={[
          { title: `Choose a ${terms.service.toLowerCase()}`, text: `Pick where the ${terms.customer.toLowerCase()} needs to go.` },
          { title: 'Type their name', text: 'Add a phone number if you have it.' },
          { title: 'Hand over the ticket', text: 'Print it or read out the number. They wait to be called.' },
        ]}
      />

      {isLoading ? (
        <Card>
          <Skeleton active />
        </Card>
      ) : services.length ? (
        <Row gutter={[16, 16]}>
          {services.map((s) => (
            <Col key={s.id} xs={24} md={12} xl={8}>
              <ServiceQueueCard service={s} />
            </Col>
          ))}
        </Row>
      ) : (
        <Card>
          <EmptyState title={`No active ${terms.services.toLowerCase()}`} description="An administrator can add them under Management." />
        </Card>
      )}

      <WalkInDrawer
        open={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        services={services ?? []}
        onIssued={(token) => {
          setWalkInOpen(false);
          setIssued(token);
        }}
      />
      <TicketModal token={issued} onClose={() => setIssued(null)} />
    </>
  );
}
