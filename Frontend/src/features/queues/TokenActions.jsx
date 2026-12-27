import { useState } from 'react';
import { useSelector } from 'react-redux';
import { App, Button, Dropdown, Popconfirm, Space, Tooltip } from 'antd';
import {
  CheckOutlined,
  CloseCircleOutlined,
  FlagOutlined,
  MoreOutlined,
  PlayCircleOutlined,
  ShareAltOutlined,
  SoundOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { selectRole } from '../auth/authSlice';
import TransferModal from './TransferModal';
import { useCallToken, useRecall, useSetPriority, useUpdateStatus } from './queueApi';

// Contextual actions for a token row. What's offered depends on the token's
// status and the viewer's role, mirroring the backend's transition rules.
export default function TokenActions({ token, size = 'small' }) {
  const role = useSelector(selectRole);
  const frontDesk = role === 'ADMIN' || role === 'RECEPTIONIST';
  const [transferOpen, setTransferOpen] = useState(false);
  const call = useCallToken();
  const recall = useRecall();
  const status = useUpdateStatus();
  const priority = useSetPriority();
  const busy = call.isPending || recall.isPending || status.isPending || priority.isPending;
  const { modal } = App.useApp();
  const set = (s) => status.mutate({ id: token.id, status: s });
  const confirm = (title, content, s) =>
    modal.confirm({ title, content, okText: 'Confirm', okButtonProps: { danger: true }, onOk: () => set(s) });

  let primary = null;
  const more = [];

  if (token.status === 'WAITING') {
    primary = (
      <Button size={size} icon={<SoundOutlined />} onClick={() => call.mutate(token.id)} loading={call.isPending}>
        Call
      </Button>
    );
    if (frontDesk) {
      more.push({
        key: 'priority',
        icon: <FlagOutlined />,
        label: token.priority ? 'Remove priority' : 'Mark as priority',
        onClick: () => priority.mutate({ id: token.id, priority: !token.priority }),
      });
      more.push({ key: 'cancel', icon: <StopOutlined />, label: 'Cancel token', danger: true, onClick: () => confirm(`Cancel ${token.displayCode}?`, `${token.customerName} will be removed from the queue.`, 'CANCELLED') });
    }
    more.push({ key: 'transfer', icon: <ShareAltOutlined />, label: 'Refer elsewhere', onClick: () => setTransferOpen(true) });
  } else if (token.status === 'CALLED') {
    primary = (
      <Space.Compact>
        <Button size={size} type="primary" icon={<PlayCircleOutlined />} onClick={() => set('SERVING')} disabled={busy}>
          Start
        </Button>
        <Tooltip title="Call again">
          <Button size={size} icon={<SoundOutlined />} onClick={() => recall.mutate(token.id)} disabled={busy} aria-label="Recall" />
        </Tooltip>
      </Space.Compact>
    );
    more.push({ key: 'complete', icon: <CheckOutlined />, label: 'Complete', onClick: () => set('COMPLETED') });
    more.push({ key: 'transfer', icon: <ShareAltOutlined />, label: 'Refer elsewhere', onClick: () => setTransferOpen(true) });
    more.push({ key: 'noshow', icon: <CloseCircleOutlined />, label: 'Mark as missed', danger: true, onClick: () => confirm(`Mark ${token.displayCode} as missed?`, 'Use this when the person did not respond after being called.', 'NO_SHOW') });
  } else if (token.status === 'SERVING') {
    primary = (
      <Popconfirm title={`Complete ${token.displayCode}?`} okText="Complete" onConfirm={() => set('COMPLETED')}>
        <Button size={size} type="primary" icon={<CheckOutlined />} disabled={busy}>
          Complete
        </Button>
      </Popconfirm>
    );
    more.push({ key: 'transfer', icon: <ShareAltOutlined />, label: 'Refer elsewhere', onClick: () => setTransferOpen(true) });
  }

  if (!primary) return null;
  return (
    <Space size={6} onClick={(e) => e.stopPropagation()}>
      {primary}
      {more.length > 0 && (
        <Dropdown menu={{ items: more }} trigger={['click']} placement="bottomRight">
          <Button size={size} type="text" icon={<MoreOutlined />} aria-label="More actions" />
        </Dropdown>
      )}
      <TransferModal token={token} open={transferOpen} onClose={() => setTransferOpen(false)} />
    </Space>
  );
}
