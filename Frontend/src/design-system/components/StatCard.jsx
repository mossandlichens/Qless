import { Card, Flex, Skeleton, Typography, theme } from 'antd';

const TONES = ['primary', 'success', 'warning', 'error', 'info'];

// KPI tile: label, big number, line icon in a tinted square, optional footnote.
export default function StatCard({ title, value, suffix, icon: Icon, tone = 'primary', footer, loading }) {
  const { token } = theme.useToken();
  const key = TONES.includes(tone) ? tone[0].toUpperCase() + tone.slice(1) : 'Primary';
  return (
    <Card variant="outlined" style={{ height: '100%' }}>
      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} />
      ) : (
        <Flex justify="space-between" align="flex-start" gap={12}>
          <div style={{ minWidth: 0 }}>
            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
              {title}
            </Typography.Text>
            <Flex align="baseline" gap={6} style={{ marginTop: 6 }}>
              <span style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.1, color: token.colorText }}>{value}</span>
              {suffix && <Typography.Text type="secondary">{suffix}</Typography.Text>}
            </Flex>
            {footer && (
              <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                {footer}
              </Typography.Text>
            )}
          </div>
          {Icon && (
            <Flex
              align="center"
              justify="center"
              style={{
                width: 40,
                height: 40,
                borderRadius: token.borderRadiusLG,
                background: token[`color${key}Bg`],
                color: token[`color${key}`],
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              <Icon />
            </Flex>
          )}
        </Flex>
      )}
    </Card>
  );
}
