import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Flex, Form, Input, Typography } from 'antd';
import { LockOutlined, LoginOutlined, MailOutlined } from '@ant-design/icons';
import { BrandMark } from '../../design-system';
import AuthLayout from '../../layouts/AuthLayout';
import { errorMessage } from '../../lib/api';
import { homePathFor } from '../../app/navigation';
import { useLogin } from './authApi';

export default function LoginPage() {
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();

  const onFinish = (values) =>
    login.mutate(values, {
      onSuccess: ({ user }) => navigate(location.state?.from?.pathname ?? homePathFor(user.role), { replace: true }),
    });

  return (
    <AuthLayout>
      <Flex justify="center" style={{ marginBottom: 24 }} className="lg:hidden">
        <BrandMark size={32} />
      </Flex>
      <Card variant="borderless" styles={{ body: { padding: 32 } }}>
        <Typography.Title level={3} style={{ marginTop: 0, marginBottom: 4 }}>
          Sign in
        </Typography.Title>
        <Typography.Text type="secondary">Welcome back. Sign in to your workspace.</Typography.Text>

        <Form layout="vertical" requiredMark={false} onFinish={onFinish} style={{ marginTop: 24 }} size="large">
          <Form.Item name="email" label="Email" rules={[{ required: true, message: 'Enter your email' }, { type: 'email', message: 'Enter a valid email' }]}>
            <Input prefix={<MailOutlined />} placeholder="you@company.com" autoComplete="email" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Enter your password' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Your password" autoComplete="current-password" />
          </Form.Item>
          {login.isError && <Alert type="error" showIcon title={errorMessage(login.error)} style={{ marginBottom: 16 }} />}
          <Button type="primary" htmlType="submit" block loading={login.isPending} icon={<LoginOutlined />}>
            Sign in
          </Button>
        </Form>

        <Typography.Paragraph type="secondary" style={{ textAlign: 'center', marginTop: 20, marginBottom: 0 }}>
          New here? <Link to="/register">Create a customer account</Link>
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary" style={{ textAlign: 'center', fontSize: 12, marginTop: 8, marginBottom: 0 }}>
          Staff accounts are created by your administrator.
        </Typography.Paragraph>
      </Card>
    </AuthLayout>
  );
}
