import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Col, Divider, Flex, Form, Input, Row, Typography } from 'antd';
import { HomeOutlined, IdcardOutlined, LockOutlined, LoginOutlined, MailOutlined, ScissorOutlined, UserOutlined } from '@ant-design/icons';
import { BrandMark } from '../../design-system';
import AuthLayout from '../../layouts/AuthLayout';
import { errorMessage } from '../../lib/api';
import { homePathFor } from '../../app/navigation';
import { useDemoLogin, useDemoStatus, useLogin } from './authApi';

// One click per role into the Luxe & Co. Hair Studio demo. Shown only when the server enables it.
const DEMO_ROLES = [
  { role: 'ADMIN', label: 'Admin', icon: HomeOutlined },
  { role: 'RECEPTIONIST', label: 'Front desk', icon: IdcardOutlined },
  { role: 'PROVIDER', label: 'Stylist', icon: ScissorOutlined },
  { role: 'CUSTOMER', label: 'Customer', icon: UserOutlined },
];

function DemoSignIn({ onSignedIn }) {
  const demo = useDemoLogin();
  return (
    <section aria-labelledby="demo-title" style={{ marginTop: 24 }}>
      <Typography.Text strong id="demo-title" style={{ display: 'block' }}>
        Try the demo
      </Typography.Text>
      <Typography.Text type="secondary" style={{ fontSize: 13 }}>
        Explore a hair studio as any role. No password needed.
      </Typography.Text>
      <Row gutter={[8, 8]} style={{ marginTop: 12 }}>
        {DEMO_ROLES.map(({ role, label, icon: Icon }) => (
          <Col span={12} key={role}>
            <Button
              block
              icon={<Icon />}
              loading={demo.isPending && demo.variables?.role === role}
              disabled={demo.isPending && demo.variables?.role !== role}
              onClick={() => demo.mutate({ role }, { onSuccess: ({ user }) => onSignedIn(user) })}
            >
              {label}
            </Button>
          </Col>
        ))}
      </Row>
      {demo.isError && <Alert type="error" showIcon title={errorMessage(demo.error)} style={{ marginTop: 12 }} />}
    </section>
  );
}

export default function LoginPage() {
  const login = useLogin();
  const { data: demoEnabled } = useDemoStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const goHome = (user) => navigate(location.state?.from?.pathname ?? homePathFor(user.role), { replace: true });
  const onFinish = (values) => login.mutate(values, { onSuccess: ({ user }) => goHome(user) });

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

        {demoEnabled && (
          <>
            <DemoSignIn onSignedIn={goHome} />
            <Divider plain style={{ margin: '24px 0 8px' }}>
              <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                or sign in with your account
              </Typography.Text>
            </Divider>
          </>
        )}

        <Form layout="vertical" onFinish={onFinish} style={{ marginTop: demoEnabled ? 8 : 24 }} size="large">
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
        {import.meta.env.VITE_DEMO && (
          <Typography.Paragraph type="secondary" style={{ textAlign: 'center', fontSize: 12, marginTop: 8, marginBottom: 0 }}>
            This demo runs in your browser and keeps its data on this device.{' '}
            <Button type="link" size="small" style={{ padding: 0, height: 'auto', fontSize: 12 }} onClick={() => window.qlessDemo.reset()}>
              Reset demo
            </Button>
          </Typography.Paragraph>
        )}
      </Card>
    </AuthLayout>
  );
}
