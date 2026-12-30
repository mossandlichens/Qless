import dayjs from 'dayjs';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { PersonCell, PriorityTag, SourceTag, StatusTag, TokenCode, formatMinutes, formatTime, useTerms } from '../../design-system';
import TokenActions from './TokenActions';

const STEP_OF = { WAITING: 0, CALLED: 1, SERVING: 2, COMPLETED: 3 };
const StatusLabel = (s) => ({ CANCELLED: 'Cancelled', NO_SHOW: 'Missed', TRANSFERRED: 'Referred to another service' })[s];

// Full details for one token, opened from any table row.
export default function TokenDrawer({ token, onClose }) {
  const terms = useTerms();
  const open = !!token;
  const waited = token?.calledAt ? dayjs(token.calledAt).diff(token.createdAt, 'minute', true) : dayjs().diff(token?.createdAt, 'minute', true);
  const ended = ['CANCELLED', 'NO_SHOW', 'TRANSFERRED'].includes(token?.status);
  const current = ended ? 1 : STEP_OF[token?.status] ?? 3;

  const steps = token
    ? [
        `Issued · ${formatTime(token.createdAt)}`,
        token.calledAt ? `Called · ${formatTime(token.calledAt)}` : ended ? StatusLabel(token.status) : 'Waiting to be called',
        token.servedAt ? `Service started · ${formatTime(token.servedAt)}` : 'Service',
        token.completedAt && token.status === 'COMPLETED' ? `Completed · ${formatTime(token.completedAt)}` : 'Completed',
      ]
    : [];

  const details = token
    ? [
        [terms.service, token.service?.name ?? '—'],
        ['Source', <SourceTag key="s" source={token.source} />],
        [terms.provider, token.provider ? `${token.provider.name}${token.provider.room ? ` · ${token.provider.room}` : ''}` : '—'],
        [token.calledAt ? 'Waited' : 'Waiting for', formatMinutes(waited)],
        ['Notes', <span key="n" className={token.notes ? undefined : 'text-muted-foreground'}>{token.notes ?? 'None'}</span>],
      ]
    : [];

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Token details</SheetTitle>
        </SheetHeader>
        {token && (
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TokenCode code={token.displayCode} size="lg" />
              <div className="flex flex-wrap gap-1.5">
                <PriorityTag priority={token.priority} />
                <StatusTag status={token.status} />
              </div>
            </div>
            <TokenActions token={token} size="default" />
            <PersonCell name={token.customerName} subtitle={token.customerPhone ?? 'No phone on file'} size="lg" />

            <ol className="flex flex-col gap-3">
              {steps.map((label, i) => {
                const done = i < current || (i === current && token.status === 'COMPLETED');
                const failed = ended && i === 1;
                return (
                  <li key={i} className="flex items-center gap-3">
                    <span
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium',
                        failed ? 'border-destructive text-destructive' : done || i === current ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className={cn(!(done || i === current) && 'text-muted-foreground', failed && 'text-destructive')}>{label}</span>
                  </li>
                );
              })}
            </ol>

            <dl className="divide-y rounded-lg border">
              {details.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[8rem_1fr] gap-2 px-3 py-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
