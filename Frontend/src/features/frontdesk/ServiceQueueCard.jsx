import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { MegaphoneIcon } from '../../design-system/icons';
import { LoadTag, TokenCode, formatMinutes, queueLoad } from '../../design-system';
import { useCallNext } from '../queues/queueApi';

// One queue, readable at a glance: how many are waiting, who is being served, who's next.
// The whole card opens the queue; the title is the real link (TaskFlow's clickable card).
export default function ServiceQueueCard({ service }) {
  const navigate = useNavigate();
  const callNext = useCallNext();
  const load = queueLoad(service.estimatedWaitMinutes);
  const now = service.nowServing[0];
  const next = service.upNext[0];
  const href = `/app/queues?service=${service.id}`;

  return (
    <Card className="h-full cursor-pointer has-[a:hover]:bg-muted/30 hover:bg-muted/30" onClick={() => navigate(href)}>
      <CardHeader>
        <CardTitle>
          <Link to={href} onClick={(e) => e.stopPropagation()} className="rounded-sm text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            {service.name}
          </Link>
        </CardTitle>
        <CardAction>
          <LoadTag load={load} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl leading-none font-semibold tabular-nums">{service.waitingCount}</span>
          <span className="text-muted-foreground">waiting · about {formatMinutes(service.estimatedWaitMinutes)}</span>
        </div>
        <dl className="flex flex-col gap-1.5 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">Now serving</dt>
            <dd>
              {now ? (
                <>
                  <TokenCode code={now.displayCode} size="sm" muted={now.status !== 'CALLED'} />
                  {now.room && <span className="text-muted-foreground"> · {now.room}</span>}
                </>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground">Next in line</dt>
            <dd>{next ? <TokenCode code={next.displayCode} size="sm" muted /> : <span className="text-muted-foreground">—</span>}</dd>
          </div>
        </dl>
        <Button
          variant="outline"
          className="mt-auto w-full"
          disabled={!service.waitingCount || callNext.isPending}
          onClick={(e) => {
            e.stopPropagation();
            callNext.mutate(service.id);
          }}
        >
          {callNext.isPending ? <Spinner data-icon="inline-start" /> : <MegaphoneIcon aria-hidden data-icon="inline-start" />}
          Call next
        </Button>
      </CardContent>
    </Card>
  );
}
