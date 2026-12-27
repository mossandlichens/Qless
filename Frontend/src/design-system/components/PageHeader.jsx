import { Flex, Typography, theme } from 'antd';

// Standard page title block: icon + title + subtitle on the left, actions on the right.
export default function PageHeader({ icon: Icon, title, subtitle, extra }) {
  const { token } = theme.useToken();
  return (
    <Flex justify="space-between" align="center" wrap gap={16} style={{ marginBottom: 24 }}>
      <Flex align="center" gap={14}>
        {Icon && (
          <Flex
            align="center"
            justify="center"
            style={{
              width: 44,
              height: 44,
              borderRadius: token.borderRadiusLG,
              background: token.colorPrimaryBg,
              color: token.colorPrimary,
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            <Icon />
          </Flex>
        )}
        <div>
          <Typography.Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
            {title}
          </Typography.Title>
          {subtitle && <Typography.Text type="secondary">{subtitle}</Typography.Text>}
        </div>
      </Flex>
      {extra && (
        <Flex gap={8} wrap>
          {extra}
        </Flex>
      )}
    </Flex>
  );
}
