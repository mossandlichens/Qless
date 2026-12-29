import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Flex, Popover, Typography, theme } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { EmptyState } from '../../design-system';
import { useMarkAllRead, useMarkRead, useNotifications } from './notificationsApi';
import NotificationItem from './NotificationItem';

export default function NotificationBell({ placement = 'bottomRight' }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { data } = useNotifications();
  const markAll = useMarkAllRead();
  const markRead = useMarkRead();
  const items = data?.items.slice(0, 6) ?? [];

  const content = (
    <div style={{ width: 360, maxWidth: 'calc(100vw - 32px)' }}>
      <Flex justify="space-between" align="center" style={{ padding: '12px 16px', borderBottom: `1px solid ${token.colorBorderSecondary}` }}>
        <Typography.Text strong>Notifications</Typography.Text>
        <Button type="link" size="small" disabled={!data?.unread} onClick={() => markAll.mutate()}>
          Mark all as read
        </Button>
      </Flex>
      <div style={{ maxHeight: 380, overflowY: 'auto' }}>
        {items.length ? (
          items.map((n) => <NotificationItem key={n.id} item={n} compact onClick={() => !n.isRead && markRead.mutate(n.id)} />)
        ) : (
          <EmptyState title="You're all caught up" description="Updates about tokens appear here." />
        )}
      </div>
      <Button
        type="text"
        block
        style={{ borderRadius: 0, height: 44 }}
        onClick={() => {
          setOpen(false);
          navigate('/app/notifications');
        }}
      >
        View all notifications
      </Button>
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement={placement}
      arrow={false}
      styles={{ container: { padding: 0 } }}
    >
      <Badge count={data?.unread} size="small" offset={[-4, 4]}>
        <Button type="text" shape="circle" icon={<BellOutlined style={{ fontSize: 18 }} />} aria-label="Notifications" />
      </Badge>
    </Popover>
  );
}
