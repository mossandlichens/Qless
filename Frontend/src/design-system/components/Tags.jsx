import { Tag, Tooltip } from 'antd';
import { useSelector } from 'react-redux';
import { ArrowLeftRightIcon, BanIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon, FlagIcon, GlobeIcon, MegaphoneIcon, RefreshCwIcon, Share2Icon, UserPlusIcon } from '../icons';
import { roleMeta, tokenSource, tokenStatus, tones } from '../tokens';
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

// The one tag primitive. Colors come from the accessible `tones` palette
// (text ≥4.5:1 on its ground in both themes) instead of AntD's preset colors.
// Icons are decorative: the label carries the meaning.
export function ToneTag({ tone = 'neutral', icon, children, style }) {
  const mode = useSelector((s) => s.ui.themeMode);
  const [color, background] = (tones[tone] ?? tones.neutral)[mode === 'dark' ? 'dark' : 'light'];
  // Badge shape from the shared system: pill, 12px medium text, 20px tall.
  return (
    <Tag
      icon={icon && <span aria-hidden="true">{icon}</span>}
      style={{
        color,
        background,
        borderColor: 'transparent',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        borderRadius: 999,
        paddingInline: 8,
        fontSize: 12,
        lineHeight: '18px',
        fontWeight: 500,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

export function StatusTag({ status }) {
  const meta = tokenStatus[status];
  const Icon = STATUS_ICONS[status];
  return (
    <Tooltip title={meta.hint}>
      <span>
        <ToneTag tone={meta.tone} icon={<Icon />}>
          {meta.label}
        </ToneTag>
      </span>
    </Tooltip>
  );
}

export function SourceTag({ source }) {
  const meta = tokenSource[source];
  const Icon = SOURCE_ICONS[source];
  return (
    <ToneTag tone={meta.tone} icon={<Icon />}>
      {meta.label}
    </ToneTag>
  );
}

export function PriorityTag({ priority }) {
  if (!priority) return null;
  return (
    <ToneTag tone="red" icon={<FlagIcon />}>
      Priority
    </ToneTag>
  );
}

// Providers show their job title when known ("Lab Technician"), else the industry term ("Doctor").
export function RoleTag({ role, title }) {
  const terms = useTerms();
  const meta = roleMeta[role];
  return <ToneTag tone={meta.tone}>{role === 'PROVIDER' ? (title ?? terms.provider) : meta.label}</ToneTag>;
}

// Calm / Busy / Very busy, from queueLoad().
export function LoadTag({ load }) {
  return (
    <ToneTag tone={load.tone} style={{ marginInlineEnd: 0 }}>
      {load.label}
    </ToneTag>
  );
}
