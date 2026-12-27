import { Col, Flex, Row, theme } from 'antd';
import { BrandMark, brand } from '../design-system';
import AuthShowcase from './AuthShowcase';

// Split screen: a three-slide product showcase on the left (hidden on small screens), form on the right.
// Both sides are vertically centered so the showcase and the form line up.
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
            The empty spacer mirrors the logo's height so the showcase sits at the true center. */}
        <Flex vertical justify="space-between" gap={32} style={{ minHeight: '100%' }} className="qless-auth-panel">
          <BrandMark size={34} inverted />
          <AuthShowcase />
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
