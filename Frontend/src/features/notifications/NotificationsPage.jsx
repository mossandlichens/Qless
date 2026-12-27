import { useState } from 'react';
import { Button, Card, Segmented, Skeleton } from 'antd';
import { BellOutlined, CheckOutlined } from '@ant-design/icons';
import { EmptyState, PageHeader } from '../../design-system';
import { useMarkAllRead, useMarkRead, useNotifications } from './notificationsApi';
import NotificationItem from './NotificationItem';

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const { data, isLoading } = useNotifications();
  const markAll = useMarkAllRead();
  const markRead = useMarkRead();
  const items = (data?.items ?? []).filter((n) => filter === 'all' || !n.isRead);

  return (
    <>
      <PageHeader
        icon={BellOutlined}
        title="Notifications"
        subtitle="Status updates about your tokens, delivered in real time."
        extra={
          <Button icon={<CheckOutlined />} disabled={!data?.unread} loading={markAll.isPending} onClick={() => markAll.mutate()}>
            Mark all as read
          </Button>
        }
      />
      <Card
        title={
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { label: 'All', value: 'all' },
              { label: `Unread${data?.unread ? ` (${data.unread})` : ''}`, value: 'unread' },
            ]}
          />
        }
        styles={{ body: { padding: 0 } }}
      >
        {isLoading ? (
          <Skeleton active style={{ padding: 24 }} />
        ) : items.length ? (
          items.map((n) => <NotificationItem key={n.id} item={n} onClick={() => !n.isRead && markRead.mutate(n.id)} />)
        ) : (
          <EmptyState title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'} />
        )}
      </Card>
    </>
  );
}
