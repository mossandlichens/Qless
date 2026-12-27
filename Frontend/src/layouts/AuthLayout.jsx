import { Col, Flex, Row, Tag, Typography, theme } from 'antd';
import { BellOutlined, FieldTimeOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons';
import { BrandMark, INDUSTRIES, brand } from '../design-system';

const FEATURES = [
  { icon: FieldTimeOutlined, title: 'Live queue position', text: 'Know exactly where you are and how long is left.' },
  { icon: BellOutlined, title: 'Instant alerts', text: 'Get notified the moment you are next.' },
  { icon: TeamOutlined, title: 'Built for every role', text: 'Front desk, providers and admins each get their own workspace.' },
  { icon: SafetyCertificateOutlined, title: 'Secure by design', text: 'Role-based access with short-lived tokens.' },
];

// Split screen: brand story on the left (hidden on small screens), form on the right.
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
        {/* Flex lives on an inner wrapper so the Col's responsive hiding (xs=0) still applies. */}
        <Flex vertical justify="space-between" gap={40} style={{ minHeight: '100%' }}>
          <BrandMark size={34} inverted />
          <div>
            <Typography.Title level={1} style={{ color: '#fff', fontWeight: 700, lineHeight: 1.15, marginBottom: 16 }}>
              Queues that respect
              <br />
              people's time.
            </Typography.Title>
            <Typography.Paragraph style={{ color: 'rgba(255,255,255,0.92)', fontSize: 16, maxWidth: 440 }}>
              One platform for hospitals, salons, service centres, banks and public offices to run fair, transparent queues.
            </Typography.Paragraph>
            <Flex vertical gap={20} style={{ marginTop: 36 }}>
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <Flex key={title} gap={14} align="flex-start">
                  <Flex
                    align="center"
                    justify="center"
                    style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.14)', fontSize: 17, flexShrink: 0 }}
                  >
                    <Icon />
                  </Flex>
                  <div>
                    <div style={{ fontWeight: 600 }}>{title}</div>
                    <div style={{ color: 'rgba(255,255,255,0.92)', fontSize: 13 }}>{text}</div>
                  </div>
                </Flex>
              ))}
            </Flex>
          </div>
          <Flex gap={8} wrap>
            {Object.entries(INDUSTRIES)
              .filter(([k]) => k !== 'OTHER')
              .map(([key, { label, icon: Icon }]) => (
                <Tag
                  key={key}
                  icon={<Icon />}
                  style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: 0, padding: '2px 10px' }}
                >
                  {label}
                </Tag>
              ))}
          </Flex>
        </Flex>
      </Col>
      <Col xs={24} lg={14} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '48px 16px' }}>
        <main id="main" tabIndex={-1} style={{ width: '100%', maxWidth: 460 }}>
          {children}
        </main>
      </Col>
    </Row>
  );
}
