import { useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { CircleCheckBigIcon, PrinterIcon } from '../../design-system/icons';
import { PriorityTag, TokenCode, formatMinutes, formatTime } from '../../design-system';

// Confirmation shown after issuing a walk-in, styled like the paper ticket it prints.
export default function TicketModal({ token, onClose }) {
  const org = useSelector((s) => s.auth.user?.organization);
  return (
    <Dialog open={!!token} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CircleCheckBigIcon aria-hidden className="size-4 text-primary" /> Token issued
          </DialogTitle>
        </DialogHeader>
        {token && (
          <div id="qless-ticket" className="flex flex-col items-center gap-1 rounded-lg border border-dashed p-6 text-center">
            <span className="text-xs tracking-widest text-muted-foreground">{org?.name?.toUpperCase()}</span>
            <span className="font-medium">{token.service.name}</span>
            <div className="my-3">
              <TokenCode code={token.displayCode} size="xl" />
            </div>
            <PriorityTag priority={token.priority} />
            <span className="mt-2 text-base font-medium">{token.customerName}</span>
            <Separator className="my-4 border-t border-dashed bg-transparent" />
            <dl className="grid w-full grid-cols-3 gap-2">
              {[
                ['Position', `#${token.position}`],
                ['Est. wait', formatMinutes(token.estimatedWaitMinutes)],
                ['Issued', formatTime(token.createdAt)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">Please watch the display screen. Your number will be called.</p>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => window.print()}>
            <PrinterIcon aria-hidden data-icon="inline-start" />
            Print ticket
          </Button>
          <Button onClick={onClose}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
