import { BanIcon, BellIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon, FlagIcon, MegaphoneIcon, Share2Icon, TagIcon } from '../../design-system/icons';
import { timeAgo } from '../../design-system';
import { cn } from '@/lib/utils';

const ICONS = {
  TOKEN_BOOKED: TagIcon,
  ALMOST_TURN: ClockIcon,
  TOKEN_CALLED: MegaphoneIcon,
  TOKEN_RECALLED: MegaphoneIcon,
  TOKEN_SERVING: BellIcon,
  TOKEN_COMPLETED: CircleCheckIcon,
  TOKEN_NO_SHOW: CircleAlertIcon,
  TOKEN_CANCELLED: BanIcon,
  TOKEN_TRANSFERRED: Share2Icon,
  // Staff alerts
  PRIORITY_ARRIVED: FlagIcon,
  REFERRAL_ARRIVED: Share2Icon,
  TOKEN_MISSED: CircleAlertIcon,
};

// One notification row. Unread rows sit on a muted fill with a primary dot and can be
// pressed to mark them read.
export default function NotificationItem({ item, onClick, compact }) {
  const Icon = ICONS[item.type] ?? BellIcon;
  const unread = !item.isRead;
  const Tag = onClick && unread ? 'button' : 'div';
  return (
    <Tag
      type={Tag === 'button' ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-3 border-b text-left outline-none last:border-b-0 focus-visible:ring-3 focus-visible:ring-ring/50',
        compact ? 'px-3 py-2.5' : 'px-4 py-3',
        unread && 'bg-muted/50',
        Tag === 'button' && 'cursor-pointer hover:bg-muted',
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon aria-hidden className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block">{item.message}</span>
        <span className="text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
      </span>
      {unread && (
        <>
          <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
          <span className="qless-sr-only">Unread. Press to mark as read.</span>
        </>
      )}
    </Tag>
  );
}
