import { useState } from 'react';
import { Button, Card, Col, Flex, Row, Typography, theme } from 'antd';
import { BulbOutlined, CloseOutlined } from '@ant-design/icons';

const isDismissed = (key) => {
  try {
    return localStorage.getItem(`qless.howto.${key}`) === '1';
  } catch {
    return false;
  }
};

// A short numbered guide shown at the top of a page for first-time users.
// Dismissal is remembered per page on this device.
export default function HowItWorks({ id, title = 'How it works', steps }) {
  const { token } = theme.useToken();
  const [hidden, setHidden] = useState(() => isDismissed(id));
  if (hidden) return null;

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(`qless.howto.${id}`, '1');
    } catch {
      /* ignore */
    }
  };

  return (
    <Card
      size="small"
      style={{ marginBottom: 16, background: token.colorPrimaryBg, borderColor: token.colorPrimaryBorder }}
      styles={{ body: { padding: '16px 20px' } }}
    >
      <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
        <Flex gap={8} align="center">
          <BulbOutlined style={{ color: token.colorPrimary }} />
          <Typography.Text strong>{title}</Typography.Text>
        </Flex>
        <Button type="text" size="small" icon={<CloseOutlined />} onClick={dismiss}>
          Got it
        </Button>
      </Flex>
      <Row gutter={[16, 12]}>
        {steps.map((s, i) => (
          <Col key={s.title} xs={24} md={24 / Math.min(steps.length, 4)}>
            <Flex gap={12} align="flex-start">
              <Flex
                align="center"
                justify="center"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: token.colorPrimary,
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 13,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </Flex>
              <div>
                <Typography.Text strong style={{ display: 'block' }}>
                  {s.title}
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                  {s.text}
                </Typography.Text>
              </div>
            </Flex>
          </Col>
        ))}
      </Row>
    </Card>
  );
}
