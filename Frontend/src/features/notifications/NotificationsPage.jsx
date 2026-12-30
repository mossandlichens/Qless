import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckIcon } from '../../design-system/icons';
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
        title="Notifications"
        subtitle="Updates about tokens and your queue, as they happen."
        extra={
          <Button variant="outline" disabled={!data?.unread || markAll.isPending} onClick={() => markAll.mutate()}>
            {markAll.isPending ? <Spinner data-icon="inline-start" /> : <CheckIcon aria-hidden data-icon="inline-start" />}
            Mark all as read
          </Button>
        }
      />
      <Tabs value={filter} onValueChange={setFilter} className="mb-4">
        <TabsList aria-label="Which notifications">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">{`Unread${data?.unread ? ` (${data.unread})` : ''}`}</TabsTrigger>
        </TabsList>
      </Tabs>
      {isLoading ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : items.length ? (
        <Card className="gap-0 py-0">
          {items.map((n) => (
            <NotificationItem key={n.id} item={n} onClick={() => !n.isRead && markRead.mutate(n.id)} />
          ))}
        </Card>
      ) : (
        <EmptyState title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'} />
      )}
    </>
  );
}
