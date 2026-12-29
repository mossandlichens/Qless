import { useDispatch, useSelector } from 'react-redux';
import { App, Button, Card, Col, Descriptions, Flex, Form, Input, Row, Select, Skeleton, Typography } from 'antd';
import { CopyOutlined, DesktopOutlined, ExportOutlined, SaveOutlined, SettingOutlined } from '@ant-design/icons';
import { INDUSTRIES, PageHeader, termsFor } from '../../design-system';
import { api } from '../../lib/api';
import { setUser } from '../auth/authSlice';
import { useOrganization, useSaveOrganization } from './adminApi';

export default function SettingsPage() {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const orgId = useSelector((s) => s.auth.user?.organizationId);
  const { data, isLoading } = useOrganization();
  const save = useSaveOrganization();
  const dispatch = useDispatch();
  // Industry drives terminology everywhere, so refresh the session user after saving.
  const onFinish = (values) =>
    save.mutate(values, { onSuccess: () => api.get('/auth/me').then((r) => dispatch(setUser(r.data.user))) });
  const industry = Form.useWatch('industry', form) ?? data?.industry;
  const terms = termsFor(industry);
  const displayUrl = `${window.location.origin}${import.meta.env.BASE_URL}display/${orgId}`;

  if (isLoading) return <Skeleton active />;

  return (
    <>
      <PageHeader icon={SettingOutlined} title="Settings" subtitle="Your business details, the words Qless uses, and your waiting-room screen." />
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <Card title="Business details">
            <Form form={form} layout="vertical" initialValues={data} onFinish={onFinish}>
              <Form.Item name="name" label="Organization name" rules={[{ required: true, min: 2 }]}>
                <Input />
              </Form.Item>
              <Form.Item name="industry" label="Industry" tooltip="Changes the labels used across the app, e.g. Patient vs Client" rules={[{ required: true }]}>
                <Select
                  options={Object.entries(INDUSTRIES).map(([value, { label, icon: Icon }]) => ({
                    value,
                    label: (
                      <Flex gap={8} align="center">
                        <Icon /> {label}
                      </Flex>
                    ),
                  }))}
                />
              </Form.Item>
              <Form.Item name="address" label="Address">
                <Input.TextArea rows={2} />
              </Form.Item>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item name="phone" label="Phone">
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item name="email" label="Contact email" rules={[{ type: 'email' }]}>
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={save.isPending}>
                Save changes
              </Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Flex vertical gap={16}>
            <Card title="Terminology preview">
              <Typography.Paragraph type="secondary">These labels appear throughout the app for your team and visitors.</Typography.Paragraph>
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="People you serve">{terms.customers}</Descriptions.Item>
                <Descriptions.Item label="Staff who serve them">{terms.providers}</Descriptions.Item>
                <Descriptions.Item label="Queues are called">{terms.services}</Descriptions.Item>
                <Descriptions.Item label="Locations are called">{terms.room}</Descriptions.Item>
                <Descriptions.Item label="A visit is a">{terms.visit}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card
              title={
                <Flex gap={8} align="center">
                  <DesktopOutlined /> Waiting-room display
                </Flex>
              }
            >
              <Typography.Paragraph type="secondary">
                Open this link on a TV in your waiting area. It shows who is being served and where, updating live. No sign-in required and no names are shown.
              </Typography.Paragraph>
              <Input
                readOnly
                aria-label="Waiting-room display link"
                value={displayUrl}
                suffix={
                  <Flex gap={4}>
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      aria-label="Copy link"
                      onClick={() => navigator.clipboard.writeText(displayUrl).then(() => message.success('Link copied'))}
                    />
                    <Button type="text" size="small" icon={<ExportOutlined />} aria-label="Open display" onClick={() => window.open(displayUrl, '_blank', 'noopener')} />
                  </Flex>
                }
              />
            </Card>
          </Flex>
        </Col>
      </Row>
    </>
  );
}
