import { Tag, Tooltip } from 'antd';
import { useSelector } from 'react-redux';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FlagOutlined,
  SoundOutlined,
  StopOutlined,
  SwapOutlined,
  SyncOutlined,
  GlobalOutlined,
  UserAddOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import { roleMeta, tokenSource, tokenStatus, tones } from '../tokens';
import { useTerms } from '../terminology';

const STATUS_ICONS = {
  WAITING: ClockCircleOutlined,
  CALLED: SoundOutlined,
  SERVING: SyncOutlined,
  COMPLETED: CheckCircleOutlined,
  CANCELLED: StopOutlined,
  NO_SHOW: ExclamationCircleOutlined,
  TRANSFERRED: SwapOutlined,
};

const SOURCE_ICONS = { ONLINE: GlobalOutlined, WALK_IN: UserAddOutlined, TRANSFER: ShareAltOutlined };

// The one tag primitive. Colors come from the accessible `tones` palette
// (text ≥4.5:1 on its ground in both themes) instead of AntD's preset colors.
// Icons are decorative: the label carries the meaning.
export function ToneTag({ tone = 'neutral', icon, children, style }) {
  const mode = useSelector((s) => s.ui.themeMode);
  const [color, background, borderColor] = (tones[tone] ?? tones.neutral)[mode === 'dark' ? 'dark' : 'light'];
  // AntD only spaces a bare .anticon from the label; the wrapped icon needs an explicit gap.
  return (
    <Tag
      icon={icon && <span aria-hidden="true">{icon}</span>}
      style={{ color, background, borderColor, display: 'inline-flex', alignItems: 'center', gap: 4, ...style }}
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
        <ToneTag tone={meta.tone} icon={<Icon spin={status === 'SERVING'} />}>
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
    <ToneTag tone="red" icon={<FlagOutlined />}>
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
