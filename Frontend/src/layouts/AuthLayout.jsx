import { Col, Flex, Row, Typography, theme } from 'antd';
import { BrandMark, brand } from '../design-system';

// Split screen: a short brand message on the left (hidden on small screens), form on the right.
// Both sides are vertically centered so the headline and the form line up.
export default function AuthLayout({ children }) {
  const { token } = theme.useToken();
  return (
    <Row style={{ minHeight: '100vh', background: token.colorBgLayout }}>
      <a href="#main" className="qless-skip">
        Skip to main content
      </a>
      <Col
        xs={0}
        lg={10}
        style={{
          background: `linear-gradient(155deg, ${brand.primaryDark} 0%, ${brand.primary} 100%)`,
          color: '#fff',
          padding: '48px 56px',
        }}
      >
        {/* Flex lives on an inner wrapper so the Col's responsive hiding (xs=0) still applies.
            The empty spacer mirrors the logo's height so the message sits at the true center. */}
        <Flex vertical justify="space-between" style={{ minHeight: '100%' }}>
          <BrandMark size={34} inverted />
          <div style={{ maxWidth: 420 }}>
            <Typography.Title level={1} style={{ color: '#fff', fontWeight: 700, lineHeight: 1.15, marginBottom: 16 }}>
              Queues that respect people's time.
            </Typography.Title>
            <Typography.Paragraph style={{ color: 'rgba(255,255,255,0.92)', fontSize: 17, lineHeight: 1.6, marginBottom: 0 }}>
              Book a token, see your place in line, and get called when it's your turn.
            </Typography.Paragraph>
          </div>
          <div style={{ height: 34 }} aria-hidden="true" />
        </Flex>
      </Col>
      <Col xs={24} lg={14} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 16px' }}>
        <main id="main" tabIndex={-1} style={{ width: '100%', maxWidth: 420 }}>
          {children}
        </main>
      </Col>
    </Row>
  );
}
