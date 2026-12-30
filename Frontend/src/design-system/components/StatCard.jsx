import { Card, Flex, Skeleton, Typography, theme } from 'antd';
import { useSelector } from 'react-redux';

// Icon tile colors: [icon, ground]. Clear, recognisable hues (green = done) that still
// keep 3:1 against their ground for non-text contrast (WCAG 1.4.11).
const TILE = {
  light: {
    primary: ['#2F54EB', '#F0F5FF'],
    success: ['#389E0D', '#F6FFED'],
    warning: ['#AD6800', '#FFF7E6'],
    error: ['#CF1322', '#FFF1F0'],
    info: ['#0958D9', '#E6F4FF'],
  },
  dark: {
    primary: ['#85A5FF', '#131629'],
    success: ['#73D13D', '#162312'],
    warning: ['#FFC53D', '#2B2111'],
    error: ['#FF7875', '#2A1215'],
    info: ['#69B1FF', '#111D2C'],
  },
};

// KPI tile: label, big number, optional line icon in a tinted square, optional one-line footnote.
// `footerTone` colors the footnote (success / warning / error) so the card reads as good or bad at a glance.
export default function StatCard({ title, value, suffix, icon: Icon, tone = 'primary', footer, footerTone, loading }) {
  const { token } = theme.useToken();
  const mode = useSelector((s) => s.ui.themeMode) === 'dark' ? 'dark' : 'light';
  const [iconColor, ground] = TILE[mode][tone] ?? TILE[mode].primary;
  return (
    <Card variant="outlined" style={{ height: '100%' }} styles={{ body: { padding: '20px 24px' } }}>
      {loading ? (
        <Skeleton active paragraph={{ rows: 1 }} />
      ) : (
        <Flex justify="space-between" align="flex-start" gap={12}>
          <div style={{ minWidth: 0 }}>
            <Typography.Text type="secondary" style={{ fontSize: 14 }}>
              {title}
            </Typography.Text>
            {/* Words (e.g. a service name) are longer than numbers, so they get a smaller size. */}
            <Flex align="baseline" gap={6} style={{ marginTop: 8 }}>
              <Typography.Text
                ellipsis={{ tooltip: typeof value === 'string' ? value : undefined }}
                style={{ fontSize: typeof value === 'string' ? 22 : 30, fontWeight: 600, lineHeight: 1.35, color: token.colorText }}
              >
                {value}
              </Typography.Text>
              {suffix && <Typography.Text type="secondary">{suffix}</Typography.Text>}
            </Flex>
            {footer && (
              <Typography.Text
                type={footerTone ? undefined : 'secondary'}
                strong={!!footerTone}
                style={{
                  fontSize: 12,
                  display: 'block',
                  marginTop: 10,
                  color: footerTone ? token[`color${footerTone[0].toUpperCase()}${footerTone.slice(1)}Text`] : undefined,
                }}
              >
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
                background: ground,
                color: iconColor,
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
