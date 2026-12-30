import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useConfirm } from '@/components/confirm';
import { BanIcon, CheckIcon, CirclePlayIcon, CircleXIcon, EllipsisVerticalIcon, FlagIcon, MegaphoneIcon, Share2Icon } from '../../design-system/icons';
import { selectRole } from '../auth/authSlice';
import TransferModal from './TransferModal';
import { useCallToken, useRecall, useSetPriority, useUpdateStatus } from './queueApi';

// Contextual actions for a token row. What's offered depends on the token's
// status and the viewer's role, mirroring the backend's transition rules.
export default function TokenActions({ token, size = 'sm' }) {
  const role = useSelector(selectRole);
  const frontDesk = role === 'ADMIN' || role === 'RECEPTIONIST';
  const [transferOpen, setTransferOpen] = useState(false);
  const confirm = useConfirm();
  const call = useCallToken();
  const recall = useRecall();
  const status = useUpdateStatus();
  const priority = useSetPriority();
  const busy = call.isPending || recall.isPending || status.isPending || priority.isPending;
  const set = (s) => status.mutate({ id: token.id, status: s });
  const confirmThen = async (options, s) => {
    if (await confirm(options)) set(s);
  };

  let primary = null;
  const more = [];
  const refer = { key: 'transfer', icon: Share2Icon, label: 'Refer elsewhere', onClick: () => setTransferOpen(true) };

  if (token.status === 'WAITING') {
    primary = (
      <Button variant="outline" size={size} onClick={() => call.mutate(token.id)} disabled={busy}>
        <MegaphoneIcon aria-hidden data-icon="inline-start" />
        Call
      </Button>
    );
    if (frontDesk) {
      more.push({
        key: 'priority',
        icon: FlagIcon,
        label: token.priority ? 'Remove priority' : 'Mark as priority',
        onClick: () => priority.mutate({ id: token.id, priority: !token.priority }),
      });
    }
    more.push(refer);
    if (frontDesk) {
      more.push({
        key: 'cancel',
        icon: BanIcon,
        label: 'Cancel token',
        destructive: true,
        onClick: () =>
          confirmThen(
            { title: `Cancel ${token.displayCode}?`, description: `${token.customerName} will be removed from the queue.`, confirmLabel: 'Cancel token', cancelLabel: 'Keep token', destructive: true },
            'CANCELLED',
          ),
      });
    }
  } else if (token.status === 'CALLED') {
    primary = (
      <>
        <Button size={size} onClick={() => set('SERVING')} disabled={busy}>
          <CirclePlayIcon aria-hidden data-icon="inline-start" />
          Start
        </Button>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size={size === 'sm' ? 'icon-sm' : 'icon'} onClick={() => recall.mutate(token.id)} disabled={busy} aria-label="Recall" />}>
            <MegaphoneIcon aria-hidden />
          </TooltipTrigger>
          <TooltipContent>Call again</TooltipContent>
        </Tooltip>
      </>
    );
    more.push({ key: 'complete', icon: CheckIcon, label: 'Complete', onClick: () => set('COMPLETED') });
    more.push(refer);
    more.push({
      key: 'noshow',
      icon: CircleXIcon,
      label: 'Mark as missed',
      destructive: true,
      onClick: () =>
        confirmThen(
          { title: `Mark ${token.displayCode} as missed?`, description: 'Use this when the person did not respond after being called.', confirmLabel: 'Mark as missed', destructive: true },
          'NO_SHOW',
        ),
    });
  } else if (token.status === 'SERVING') {
    primary = (
      <Button
        size={size}
        disabled={busy}
        onClick={() => confirmThen({ title: `Complete ${token.displayCode}?`, confirmLabel: 'Complete' }, 'COMPLETED')}
      >
        <CheckIcon aria-hidden data-icon="inline-start" />
        Complete
      </Button>
    );
    more.push(refer);
  }

  if (!primary) return null;
  const firstDestructive = more.findIndex((m) => m.destructive);
  return (
    <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
      {primary}
      {more.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
            <EllipsisVerticalIcon aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {more.map((m, i) => (
              <span key={m.key} className="contents">
                {i === firstDestructive && i > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem variant={m.destructive ? 'destructive' : 'default'} onClick={m.onClick}>
                  <m.icon aria-hidden />
                  {m.label}
                </DropdownMenuItem>
              </span>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <TransferModal token={token} open={transferOpen} onClose={() => setTransferOpen(false)} />
    </div>
  );
}
