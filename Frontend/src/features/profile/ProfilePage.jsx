import { useDispatch, useSelector } from 'react-redux';
import { App, Alert, Button, Card, Col, Descriptions, Divider, Flex, Form, Input, Row, Switch, Tabs, Typography } from 'antd';
import {
  BgColorsOutlined,
  EnvironmentOutlined,
  LockOutlined,
  MailOutlined,
  MoonOutlined,
  PhoneOutlined,
  SafetyOutlined,
  SaveOutlined,
  UserOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { PageHeader, RoleTag, UserAvatar, termsFor, timeAgo } from '../../design-system';
import { errorMessage } from '../../lib/api';
import { toggleTheme } from '../../app/uiSlice';
import { isStaffRole, selectUser } from '../auth/authSlice';
import { useChangePassword, useUpdateProfile } from '../auth/authApi';
import { passwordRules } from '../auth/RegisterPage';

function DetailsForm({ user }) {
  const { message } = App.useApp();
  const update = useUpdateProfile();
  const staff = isStaffRole(user.role);
  return (
    <Form
      layout="vertical"
      requiredMark="optional"
      initialValues={{ name: user.name, phone: user.phone ?? '', title: user.title ?? '' }}
      onFinish={(v) => update.mutate(v, { onSuccess: () => message.success('Profile updated') })}
      style={{ maxWidth: 520 }}
    >
      <Form.Item name="name" label="Full name" rules={[{ required: true, min: 2, message: 'Enter your name' }]}>
        <Input prefix={<UserOutlined />} />
      </Form.Item>
      <Form.Item label="Email" htmlFor="profile-email" extra="Contact your administrator to change your sign-in email.">
        <Input id="profile-email" prefix={<MailOutlined />} value={user.email} disabled />
      </Form.Item>
      <Form.Item name="phone" label="Phone" rules={[{ pattern: /^\+?[\d\s()-]{7,20}$/, message: 'Enter a valid phone number' }]}>
        <Input prefix={<PhoneOutlined />} placeholder="+1 (555) 123-4567" />
      </Form.Item>
      {staff && (
        <Form.Item name="title" label="Job title">
          <Input placeholder="e.g. Senior Stylist" />
        </Form.Item>
      )}
      {update.isError && <Alert type="error" showIcon title={errorMessage(update.error)} style={{ marginBottom: 16 }} />}
      <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={update.isPending}>
        Save changes
      </Button>
    </Form>
  );
}

function SecurityForm() {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const change = useChangePassword();
  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      style={{ maxWidth: 520 }}
      onFinish={({ currentPassword, newPassword }) =>
        change.mutate(
          { currentPassword, newPassword },
          {
            onSuccess: () => {
              form.resetFields();
              message.success('Password changed. Other devices have been signed out.');
            },
          },
        )
      }
    >
      <Alert type="info" showIcon title="Changing your password signs you out on every other device." style={{ marginBottom: 20 }} />
      <Form.Item name="currentPassword" label="Current password" rules={[{ required: true, message: 'Enter your current password' }]}>
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Form.Item name="newPassword" label="New password" rules={passwordRules} hasFeedback>
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirm"
        label="Confirm new password"
        dependencies={['newPassword']}
        hasFeedback
        rules={[
          { required: true, message: 'Confirm your new password' },
          ({ getFieldValue }) => ({
            validator: (_, v) => (!v || getFieldValue('newPassword') === v ? Promise.resolve() : Promise.reject(new Error('Passwords do not match'))),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      {change.isError && <Alert type="error" showIcon title={errorMessage(change.error)} style={{ marginBottom: 16 }} />}
      <Button type="primary" htmlType="submit" icon={<SafetyOutlined />} loading={change.isPending}>
        Update password
      </Button>
    </Form>
  );
}

function Preferences() {
  const dispatch = useDispatch();
  const mode = useSelector((s) => s.ui.themeMode);
  return (
    <Flex justify="space-between" align="center" style={{ maxWidth: 520 }}>
      <Flex gap={12} align="center">
        <MoonOutlined style={{ fontSize: 18 }} />
        <div>
          <Typography.Text strong>Dark mode</Typography.Text>
          <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
            Easier on the eyes in low light. Saved on this device.
          </Typography.Text>
        </div>
      </Flex>
      <Switch checked={mode === 'dark'} onChange={() => dispatch(toggleTheme())} />
    </Flex>
  );
}

export default function ProfilePage() {
  const user = useSelector(selectUser);
  const terms = termsFor(user.organization?.industry);

  return (
    <>
      <PageHeader icon={UserOutlined} title="My profile" subtitle="Manage your personal details, password and preferences." />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card>
            <Flex vertical align="center" gap={8} style={{ textAlign: 'center' }}>
              <UserAvatar name={user.name} size={88} />
              <Typography.Title level={4} style={{ margin: '8px 0 0' }}>
                {user.name}
              </Typography.Title>
              {user.title && <Typography.Text type="secondary">{user.title}</Typography.Text>}
              <RoleTag role={user.role} title={user.title} />
            </Flex>
            <Divider />
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{user.phone ?? '—'}</Descriptions.Item>
              {user.organization && <Descriptions.Item label="Organization">{user.organization.name}</Descriptions.Item>}
              {user.service && <Descriptions.Item label={terms.service}>{user.service.name}</Descriptions.Item>}
              {user.room && (
                <Descriptions.Item label={terms.room}>
                  <EnvironmentOutlined /> {user.room}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Member since">{dayjs(user.createdAt).format('MMM D, YYYY')}</Descriptions.Item>
              <Descriptions.Item label="Last sign-in">{timeAgo(user.lastLoginAt)}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card>
            <Tabs
              items={[
                { key: 'details', label: <span><UserOutlined /> Personal details</span>, children: <DetailsForm user={user} /> },
                { key: 'security', label: <span><LockOutlined /> Password & security</span>, children: <SecurityForm /> },
                { key: 'prefs', label: <span><BgColorsOutlined /> Preferences</span>, children: <Preferences /> },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
}
