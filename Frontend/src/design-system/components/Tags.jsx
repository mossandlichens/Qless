import { Tag, Tooltip } from 'antd';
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
import { roleMeta, tokenSource, tokenStatus } from '../tokens';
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

export function StatusTag({ status }) {
  const meta = tokenStatus[status];
  const Icon = STATUS_ICONS[status];
  return (
    <Tooltip title={meta.hint}>
      <Tag color={meta.color} icon={<Icon spin={status === 'SERVING'} />}>
        {meta.label}
      </Tag>
    </Tooltip>
  );
}

export function SourceTag({ source }) {
  const meta = tokenSource[source];
  const Icon = SOURCE_ICONS[source];
  return (
    <Tag color={meta.color} variant="filled" icon={<Icon />}>
      {meta.label}
    </Tag>
  );
}

export function PriorityTag({ priority }) {
  if (!priority) return null;
  return (
    <Tag color="red" icon={<FlagOutlined />}>
      Priority
    </Tag>
  );
}

// Providers show their job title when known ("Lab Technician"), else the industry term ("Doctor").
export function RoleTag({ role, title }) {
  const terms = useTerms();
  const meta = roleMeta[role];
  return <Tag color={meta.color}>{role === 'PROVIDER' ? (title ?? terms.provider) : meta.label}</Tag>;
}
