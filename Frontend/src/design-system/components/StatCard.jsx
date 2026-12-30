import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const FOOTER_TONE = { success: 'text-foreground', warning: 'text-foreground', error: 'text-destructive' };

// KPI tile: a label, one big number (or a short word) and at most one footnote.
export default function StatCard({ title, value, suffix, icon: Icon, footer, footerTone, loading }) {
  return (
    <Card size="sm" className="h-full">
      <CardContent className="flex flex-col gap-1">
        {loading ? (
          <Skeleton className="h-16 w-full" />
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>{title}</span>
              {Icon && <Icon aria-hidden className="size-4" />}
            </div>
            <div className="flex min-w-0 items-baseline gap-1.5">
              <span
                className={cn(
                  'truncate font-semibold tabular-nums',
                  typeof value === 'string' ? 'text-lg' : 'text-3xl leading-9',
                )}
                title={typeof value === 'string' ? value : undefined}
              >
                {value}
              </span>
              {suffix && <span className="text-muted-foreground">{suffix}</span>}
            </div>
            {footer && (
              <span className={cn('text-xs', footerTone ? cn('font-medium', FOOTER_TONE[footerTone]) : 'text-muted-foreground')}>
                {footer}
              </span>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
