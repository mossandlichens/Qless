import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeftRightIcon, BanIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon, FlagIcon, GlobeIcon, MegaphoneIcon, RefreshCwIcon, Share2Icon, UserPlusIcon } from '../icons';
import { roleMeta, tokenSource, tokenStatus } from '../tokens';
import { useTerms } from '../terminology';

const STATUS_ICONS = {
  WAITING: ClockIcon,
  CALLED: MegaphoneIcon,
  SERVING: RefreshCwIcon,
  COMPLETED: CircleCheckIcon,
  CANCELLED: BanIcon,
  NO_SHOW: CircleAlertIcon,
  TRANSFERRED: ArrowLeftRightIcon,
};

const SOURCE_ICONS = { ONLINE: GlobeIcon, WALK_IN: UserPlusIcon, TRANSFER: Share2Icon };

// The one tag primitive: a shadcn Badge (default, secondary, outline or destructive).
// Icons are decorative: the label carries the meaning.
export function ToneTag({ variant = 'secondary', icon, children, className }) {
  return (
    <Badge variant={variant} className={className}>
      {icon}
      {children}
    </Badge>
  );
}

export function StatusTag({ status }) {
  const meta = tokenStatus[status];
  const Icon = STATUS_ICONS[status];
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        <ToneTag variant={meta.variant} icon={<Icon aria-hidden data-icon="inline-start" />}>
          {meta.label}
        </ToneTag>
      </TooltipTrigger>
      <TooltipContent>{meta.hint}</TooltipContent>
    </Tooltip>
  );
}

export function SourceTag({ source }) {
  const Icon = SOURCE_ICONS[source];
  return (
    <ToneTag variant="outline" icon={<Icon aria-hidden data-icon="inline-start" />}>
      {tokenSource[source].label}
    </ToneTag>
  );
}

export function PriorityTag({ priority }) {
  if (!priority) return null;
  return (
    <ToneTag variant="destructive" icon={<FlagIcon aria-hidden data-icon="inline-start" />}>
      Priority
    </ToneTag>
  );
}

// Providers show their job title when known ("Lab Technician"), else the industry term ("Doctor").
export function RoleTag({ role, title }) {
  const terms = useTerms();
  return <ToneTag variant={role === 'ADMIN' ? 'default' : 'secondary'}>{role === 'PROVIDER' ? (title ?? terms.provider) : roleMeta[role].label}</ToneTag>;
}

// Calm / Busy / Very busy, from queueLoad().
export function LoadTag({ load }) {
  return <ToneTag variant={load.variant}>{load.label}</ToneTag>;
}
