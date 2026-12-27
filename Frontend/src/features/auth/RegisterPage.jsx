import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { LockOutlined, MailOutlined, PhoneOutlined, UserAddOutlined, UserOutlined } from '@ant-design/icons';
import AuthLayout from '../../layouts/AuthLayout';
import { errorMessage } from '../../lib/api';
import { useRegister } from './authApi';

export const passwordRules = [
  { required: true, message: 'Choose a password' },
  { min: 8, message: 'At least 8 characters' },
  { pattern: /[A-Za-z]/, message: 'Include at least one letter' },
  { pattern: /\d/, message: 'Include at least one number' },
];

export default function RegisterPage() {
  const register = useRegister();
  const navigate = useNavigate();

  const onFinish = ({ confirm, phone, ...values }) =>
    register.mutate({ ...values, ...(phone && { phone }) }, { onSuccess: () => navigate('/app/book', { replace: true }) });

  return (
    <AuthLayout>
      <Card variant="borderless" styles={{ body: { padding: 32 } }}>
        <Typography.Title level={3} style={{ marginTop: 0, marginBottom: 4 }}>
          Create your account
        </Typography.Title>
        <Typography.Text type="secondary">Book tokens online and track your place in line from anywhere.</Typography.Text>

        <Form layout="vertical" requiredMark="optional" onFinish={onFinish} style={{ marginTop: 24 }} size="large">
          <Form.Item name="name" label="Full name" rules={[{ required: true, min: 2, message: 'Enter your full name' }]}>
            <Input prefix={<UserOutlined />} placeholder="Jordan Avery" autoComplete="name" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}>
            <Input prefix={<MailOutlined />} placeholder="you@example.com" autoComplete="email" />
          </Form.Item>
          <Form.Item name="phone" label="Mobile number" tooltip="Used by the front desk if they need to reach you.">
            <Input prefix={<PhoneOutlined />} placeholder="+1 (555) 123-4567" autoComplete="tel" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={passwordRules} hasFeedback>
            <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="Confirm password"
            dependencies={['password']}
            hasFeedback
            rules={[
              { required: true, message: 'Confirm your password' },
              ({ getFieldValue }) => ({
                validator: (_, v) => (!v || getFieldValue('password') === v ? Promise.resolve() : Promise.reject(new Error('Passwords do not match'))),
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>
          {register.isError && <Alert type="error" showIcon title={errorMessage(register.error)} style={{ marginBottom: 16 }} />}
          <Button type="primary" htmlType="submit" block loading={register.isPending} icon={<UserAddOutlined />}>
            Create account
          </Button>
        </Form>
        <Typography.Paragraph type="secondary" style={{ textAlign: 'center', marginTop: 16, marginBottom: 0 }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </Typography.Paragraph>
        <Alert
          style={{ marginTop: 20 }}
          type="info"
          showIcon
          title="Work at a hospital, salon or service centre?"
          description="Staff accounts are created by your organization's administrator."
        />
      </Card>
    </AuthLayout>
  );
}
