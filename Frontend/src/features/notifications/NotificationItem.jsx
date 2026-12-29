import { Badge, Flex, Typography, theme } from 'antd';
import {
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FlagOutlined,
  ShareAltOutlined,
  SoundOutlined,
  StopOutlined,
  TagOutlined,
} from '@ant-design/icons';
import { timeAgo } from '../../design-system';

const ICONS = {
  TOKEN_BOOKED: [TagOutlined, 'Primary'],
  ALMOST_TURN: [ClockCircleOutlined, 'Info'],
  TOKEN_CALLED: [SoundOutlined, 'Warning'],
  TOKEN_RECALLED: [SoundOutlined, 'Warning'],
  TOKEN_SERVING: [BellOutlined, 'Primary'],
  TOKEN_COMPLETED: [CheckCircleOutlined, 'Success'],
  TOKEN_NO_SHOW: [ExclamationCircleOutlined, 'Error'],
  TOKEN_CANCELLED: [StopOutlined, 'Error'],
  TOKEN_TRANSFERRED: [ShareAltOutlined, 'Info'],
  // Staff alerts
  PRIORITY_ARRIVED: [FlagOutlined, 'Warning'],
  REFERRAL_ARRIVED: [ShareAltOutlined, 'Info'],
  TOKEN_MISSED: [ExclamationCircleOutlined, 'Error'],
};

export default function NotificationItem({ item, onClick, compact }) {
  const { token } = theme.useToken();
  const [Icon, tone] = ICONS[item.type] ?? [BellOutlined, 'Primary'];
  return (
    <Flex
      gap={12}
      align="flex-start"
      onClick={onClick}
      {...(onClick && !item.isRead
        ? { role: 'button', tabIndex: 0, onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && onClick() }
        : {})}
      style={{
        padding: compact ? '12px 16px' : '16px 20px',
        cursor: onClick ? 'pointer' : 'default',
        background: item.isRead ? 'transparent' : token.colorPrimaryBg,
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      <Flex
        align="center"
        justify="center"
        style={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          flexShrink: 0,
          background: token[`color${tone}Bg`],
          color: token[`color${tone}`],
          fontSize: 15,
        }}
      >
        <Icon />
      </Flex>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Typography.Text style={{ display: 'block' }}>{item.message}</Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {timeAgo(item.createdAt)}
        </Typography.Text>
      </div>
      {!item.isRead && (
        <>
          <Badge status="processing" />
          <span className="qless-sr-only">Unread. Press to mark as read.</span>
        </>
      )}
    </Flex>
  );
}
