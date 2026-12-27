import { useState } from 'react';
import { useSelector } from 'react-redux';
import { App, Badge, Button, Card, Drawer, Dropdown, Flex, Form, Input, Modal, Radio, Segmented, Select, Table, Tabs, Typography, theme } from 'antd';
import {
  EditOutlined,
  KeyOutlined,
  MoreOutlined,
  PlusOutlined,
  SafetyOutlined,
  SearchOutlined,
  StopOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { EmptyState, PageHeader, PersonCell, RoleTag, timeAgo, useTerms } from '../../design-system';
import { selectUser } from '../auth/authSlice';
import { passwordRules } from '../auth/RegisterPage';
import { useServices } from '../queues/queueApi';
import { useSaveStaff, useStaff } from './adminApi';
import AccessMatrix from './AccessMatrix';

const generatePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const pick = (s) => s[Math.floor(Math.random() * s.length)];
  return Array.from({ length: 8 }, () => pick(chars)).join('') + pick(digits) + pick(digits);
};

function RoleOption({ title, description }) {
  return (
    <div>
      <Typography.Text strong>{title}</Typography.Text>
      <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
        {description}
      </Typography.Text>
    </div>
  );
}

function StaffDrawer({ member, open, onClose }) {
  const [form] = Form.useForm();
  const { token } = theme.useToken();
  const terms = useTerms();
  const { data: services = [] } = useServices();
  const save = useSaveStaff();
  const isNew = !member?.id;
  const role = Form.useWatch('role', form);

  const onFinish = ({ serviceId, ...values }) =>
    save.mutate({ id: member?.id, ...values, serviceId: values.role === 'PROVIDER' ? serviceId : null }, { onSuccess: onClose });

  const roles = [
    { value: 'RECEPTIONIST', title: 'Front desk', description: 'Issues walk-in tokens and manages every queue.' },
    { value: 'PROVIDER', title: terms.provider, description: `Serves ${terms.customers.toLowerCase()} in one assigned ${terms.service.toLowerCase()}.` },
    { value: 'ADMIN', title: 'Administrator', description: 'Full access, including staff, settings and analytics.' },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size={500}
      destroyOnHidden
      title={isNew ? 'Add staff member' : `Edit ${member.name}`}
      footer={
        <Flex justify="flex-end" gap={8}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={save.isPending} onClick={() => form.submit()}>
            {isNew ? 'Create account' : 'Save changes'}
          </Button>
        </Flex>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
        onFinish={onFinish}
        initialValues={member?.id ? { ...member, serviceId: member.service?.id } : { role: 'RECEPTIONIST', password: generatePassword() }}
      >
        <Form.Item name="name" label="Full name" rules={[{ required: true, min: 2, message: 'Enter a name' }]}>
          <Input placeholder="Jordan Avery" />
        </Form.Item>
        <Form.Item name="email" label="Work email" rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}>
          <Input placeholder="name@organization.com" disabled={!isNew} />
        </Form.Item>
        <Form.Item name="phone" label="Phone">
          <Input placeholder="+1 (555) 123-4567" />
        </Form.Item>
        <Form.Item name="role" label="Role & access" rules={[{ required: true }]}>
          <Radio.Group style={{ width: '100%' }}>
            <Flex vertical gap={8}>
              {roles.map((r) => (
                <label
                  key={r.value}
                  style={{
                    display: 'flex',
                    gap: 8,
                    padding: 12,
                    cursor: 'pointer',
                    borderRadius: token.borderRadiusLG,
                    border: `1px solid ${role === r.value ? token.colorPrimary : token.colorBorderSecondary}`,
                    background: role === r.value ? token.colorPrimaryBg : 'transparent',
                  }}
                >
                  <Radio value={r.value} />
                  <RoleOption {...r} />
                </label>
              ))}
            </Flex>
          </Radio.Group>
        </Form.Item>
        {role === 'PROVIDER' && (
          <Form.Item name="serviceId" label={`Assigned ${terms.service.toLowerCase()}`} rules={[{ required: true, message: `Assign a ${terms.service.toLowerCase()}` }]}>
            <Select placeholder={`Select ${terms.service.toLowerCase()}`} options={services.map((s) => ({ value: s.id, label: s.name }))} />
          </Form.Item>
        )}
        <Flex gap={16}>
          <Form.Item name="title" label="Job title" style={{ flex: 1 }}>
            <Input placeholder={role === 'PROVIDER' ? 'e.g. Cardiologist' : 'e.g. Front Desk Coordinator'} />
          </Form.Item>
          <Form.Item name="room" label={terms.room} tooltip={`Shown to ${terms.customers.toLowerCase()} when they are called`} style={{ flex: 1 }}>
            <Input placeholder={`${terms.room} 1`} />
          </Form.Item>
        </Flex>
        {isNew && (
          <Form.Item name="password" label="Temporary password" rules={passwordRules} extra="Share it securely. They can change it from their profile.">
            <Input
              suffix={
                <Button type="text" size="small" icon={<ThunderboltOutlined />} onClick={() => form.setFieldValue('password', generatePassword())}>
                  Generate
                </Button>
              }
            />
          </Form.Item>
        )}
      </Form>
    </Drawer>
  );
}

function ResetPasswordModal({ member, onClose }) {
  const [form] = Form.useForm();
  const save = useSaveStaff();
  return (
    <Modal
      open={!!member}
      onCancel={onClose}
      title={`Reset password for ${member?.name}`}
      okText="Reset password"
      confirmLoading={save.isPending}
      onOk={() => form.validateFields().then(({ password }) => save.mutate({ id: member.id, password }, { onSuccess: onClose }))}
      destroyOnHidden
    >
      <Typography.Paragraph type="secondary">They will be signed out of every device and must use the new password.</Typography.Paragraph>
      <Form form={form} layout="vertical" initialValues={{ password: generatePassword() }}>
        <Form.Item name="password" label="New password" rules={passwordRules}>
          <Input suffix={<Button type="text" size="small" aria-label="Generate password" icon={<ThunderboltOutlined />} onClick={() => form.setFieldValue('password', generatePassword())} />} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default function StaffPage() {
  const terms = useTerms();
  const me = useSelector(selectUser);
  const { modal } = App.useApp();
  const [role, setRole] = useState('ALL');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [resetting, setResetting] = useState(null);
  const { data = [], isLoading } = useStaff({ role: role === 'ALL' ? undefined : role, q: q || undefined });
  const save = useSaveStaff();

  const toggleActive = (m) =>
    modal.confirm({
      title: m.isActive ? `Disable ${m.name}?` : `Enable ${m.name}?`,
      content: m.isActive ? 'They will be signed out immediately and cannot sign in until re-enabled.' : 'They will be able to sign in again.',
      okText: m.isActive ? 'Disable' : 'Enable',
      okButtonProps: { danger: m.isActive },
      onOk: () => save.mutateAsync({ id: m.id, isActive: !m.isActive }),
    });

  const columns = [
    { title: 'Name', key: 'name', render: (_, m) => <PersonCell name={m.name} subtitle={m.email} /> },
    { title: 'Role', dataIndex: 'role', render: (r) => <RoleTag role={r} /> },
    {
      title: 'Assignment',
      key: 'assignment',
      render: (_, m) => (
        <div>
          <Typography.Text>{m.service?.name ?? m.title ?? '—'}</Typography.Text>
          {m.room && (
            <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
              {m.room}
            </Typography.Text>
          )}
        </div>
      ),
    },
    { title: 'Phone', dataIndex: 'phone', responsive: ['xl'], render: (p) => p ?? '—' },
    { title: 'Status', dataIndex: 'isActive', render: (a) => <Badge status={a ? 'success' : 'default'} text={a ? 'Active' : 'Disabled'} /> },
    { title: 'Last sign-in', dataIndex: 'lastLoginAt', responsive: ['lg'], render: (d) => (d ? timeAgo(d) : <Typography.Text type="secondary">Never</Typography.Text>) },
    {
      title: '',
      key: 'actions',
      align: 'right',
      render: (_, m) => (
        <Flex gap={4} justify="flex-end">
          <Button type="text" icon={<EditOutlined />} onClick={() => setEditing(m)} aria-label={`Edit ${m.name}`} />
          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                { key: 'reset', icon: <KeyOutlined />, label: 'Reset password', onClick: () => setResetting(m) },
                {
                  key: 'toggle',
                  icon: m.isActive ? <StopOutlined /> : <CheckCircleOutlined />,
                  label: m.isActive ? 'Disable account' : 'Enable account',
                  danger: m.isActive,
                  disabled: m.id === me.id,
                  onClick: () => toggleActive(m),
                },
              ],
            }}
          >
            <Button type="text" icon={<MoreOutlined />} aria-label="More actions" />
          </Dropdown>
        </Flex>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        icon={TeamOutlined}
        title="Staff & access"
        subtitle="Invite your team and control what each person can see and do."
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>
            Add staff member
          </Button>
        }
      />
      <Tabs
        items={[
          {
            key: 'people',
            label: (
              <span>
                <TeamOutlined /> People
              </span>
            ),
            children: (
              <Card styles={{ body: { padding: 0 } }}>
                <Flex gap={12} wrap style={{ padding: 16 }} align="center">
                  <Segmented
                    value={role}
                    onChange={setRole}
                    options={[
                      { label: 'All', value: 'ALL' },
                      { label: 'Admins', value: 'ADMIN' },
                      { label: 'Front desk', value: 'RECEPTIONIST' },
                      { label: terms.providers, value: 'PROVIDER' },
                    ]}
                  />
                  <Input allowClear prefix={<SearchOutlined />} aria-label="Search staff" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 260, maxWidth: '100%' }} />
                </Flex>
                <Table
                  rowKey="id"
                  loading={isLoading}
                  dataSource={data}
                  columns={columns}
                  pagination={false}
                  scroll={{ x: 'max-content' }}
                  locale={{ emptyText: <EmptyState title="No staff found" /> }}
                />
              </Card>
            ),
          },
          {
            key: 'roles',
            label: (
              <span>
                <SafetyOutlined /> Roles & permissions
              </span>
            ),
            children: (
              <Card title="What each role can do" styles={{ body: { padding: 0 } }}>
                <AccessMatrix />
              </Card>
            ),
          },
        ]}
      />
      <StaffDrawer key={editing?.id ?? 'new'} member={editing} open={!!editing} onClose={() => setEditing(null)} />
      <ResetPasswordModal member={resetting} onClose={() => setResetting(null)} />
    </>
  );
}
