import { Flex, Typography } from 'antd';

// Standard page title block: title + one-line subtitle on the left, actions on the right.
// `icon` is accepted for older call sites but no longer drawn: the sidebar already shows where you are.
export default function PageHeader({ title, subtitle, extra }) {
  return (
    <Flex justify="space-between" align="center" wrap gap={16} style={{ marginBottom: 24 }}>
      <div style={{ minWidth: 0 }}>
        <Typography.Title level={1} style={{ margin: 0, fontSize: 24, fontWeight: 500, lineHeight: '32px' }}>
          {title}
        </Typography.Title>
        {subtitle && (
          <Typography.Text type="secondary">
            {subtitle}
          </Typography.Text>
        )}
      </div>
      {extra && (
        <Flex gap={8} wrap>
          {extra}
        </Flex>
      )}
    </Flex>
  );
}
