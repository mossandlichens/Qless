import { Badge, Flex, Typography, theme } from 'antd';
import { BanIcon, BellIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon, FlagIcon, MegaphoneIcon, Share2Icon, TagIcon } from '../../design-system/icons';
import { timeAgo } from '../../design-system';

const ICONS = {
  TOKEN_BOOKED: [TagIcon, 'Primary'],
  ALMOST_TURN: [ClockIcon, 'Info'],
  TOKEN_CALLED: [MegaphoneIcon, 'Warning'],
  TOKEN_RECALLED: [MegaphoneIcon, 'Warning'],
  TOKEN_SERVING: [BellIcon, 'Primary'],
  TOKEN_COMPLETED: [CircleCheckIcon, 'Success'],
  TOKEN_NO_SHOW: [CircleAlertIcon, 'Error'],
  TOKEN_CANCELLED: [BanIcon, 'Error'],
  TOKEN_TRANSFERRED: [Share2Icon, 'Info'],
  // Staff alerts
  PRIORITY_ARRIVED: [FlagIcon, 'Warning'],
  REFERRAL_ARRIVED: [Share2Icon, 'Info'],
  TOKEN_MISSED: [CircleAlertIcon, 'Error'],
};

export default function NotificationItem({ item, onClick, compact }) {
  const { token } = theme.useToken();
  const [Icon, tone] = ICONS[item.type] ?? [BellIcon, 'Primary'];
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
          fontSize: 14,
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
