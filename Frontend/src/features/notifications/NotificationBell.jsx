import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { BellIcon } from '../../design-system/icons';
import { EmptyState } from '../../design-system';
import { useMarkAllRead, useMarkRead, useNotifications } from './notificationsApi';
import NotificationItem from './NotificationItem';

// The bell in the header: an outline icon button, like the theme menu beside it.
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data } = useNotifications();
  const markAll = useMarkAllRead();
  const markRead = useMarkRead();
  const items = data?.items.slice(0, 6) ?? [];
  const unread = data?.unread ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={<Button variant="outline" size="icon" className="relative" />}
              aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
            />
          }
        >
          <BellIcon aria-hidden />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-medium text-primary-foreground"
            >
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </TooltipTrigger>
        <TooltipContent side="bottom">Notifications</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-90 max-w-[calc(100vw-32px)] gap-0 p-0">
        <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
          <span className="font-medium">Notifications</span>
          <Button variant="ghost" size="sm" disabled={!unread} onClick={() => markAll.mutate()}>
            Mark all as read
          </Button>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {items.length ? (
            items.map((n) => <NotificationItem key={n.id} item={n} compact onClick={() => !n.isRead && markRead.mutate(n.id)} />)
          ) : (
            <EmptyState className="m-3" title="You're all caught up" description="Updates about tokens appear here." />
          )}
        </div>
        <div className="border-t p-1">
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              setOpen(false);
              navigate('/app/notifications');
            }}
          >
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
