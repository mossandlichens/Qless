import { Descriptions, Drawer, Flex, Space, Steps, Typography } from 'antd';
import dayjs from 'dayjs';
import { PersonCell, PriorityTag, SourceTag, StatusTag, TokenCode, formatMinutes, formatTime, useTerms } from '../../design-system';
import TokenActions from './TokenActions';

const STEP_OF = { WAITING: 0, CALLED: 1, SERVING: 2, COMPLETED: 3 };

// Full details for one token, opened from any table row.
export default function TokenDrawer({ token, onClose }) {
  const terms = useTerms();
  const open = !!token;
  const waited = token?.calledAt ? dayjs(token.calledAt).diff(token.createdAt, 'minute', true) : dayjs().diff(token?.createdAt, 'minute', true);
  const ended = ['CANCELLED', 'NO_SHOW', 'TRANSFERRED'].includes(token?.status);

  return (
    <Drawer open={open} onClose={onClose} size={440} title="Token details" destroyOnHidden extra={token && <TokenActions token={token} />}>
      {token && (
        <Flex vertical gap={24}>
          <Flex justify="space-between" align="center">
            <TokenCode code={token.displayCode} size="lg" />
            <Space>
              <PriorityTag priority={token.priority} />
              <StatusTag status={token.status} />
            </Space>
          </Flex>

          <PersonCell name={token.customerName} subtitle={token.customerPhone ?? 'No phone on file'} size="large" />

          <Steps
            size="small"
            orientation="vertical"
            status={ended ? 'error' : undefined}
            current={ended ? 1 : STEP_OF[token.status] ?? 3}
            items={[
              { title: `Issued · ${formatTime(token.createdAt)}` },
              { title: token.calledAt ? `Called · ${formatTime(token.calledAt)}` : ended ? StatusLabel(token.status) : 'Waiting to be called' },
              { title: token.servedAt ? `Service started · ${formatTime(token.servedAt)}` : 'Service' },
              { title: token.completedAt && token.status === 'COMPLETED' ? `Completed · ${formatTime(token.completedAt)}` : 'Completed' },
            ]}
          />

          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label={terms.service}>{token.service?.name ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Source">
              <SourceTag source={token.source} />
            </Descriptions.Item>
            <Descriptions.Item label={terms.provider}>
              {token.provider ? `${token.provider.name}${token.provider.room ? ` · ${token.provider.room}` : ''}` : '—'}
            </Descriptions.Item>
            <Descriptions.Item label={token.calledAt ? 'Waited' : 'Waiting for'}>{formatMinutes(waited)}</Descriptions.Item>
            <Descriptions.Item label="Notes">
              <Typography.Text type={token.notes ? undefined : 'secondary'}>{token.notes ?? 'None'}</Typography.Text>
            </Descriptions.Item>
          </Descriptions>
        </Flex>
      )}
    </Drawer>
  );
}

const StatusLabel = (s) => ({ CANCELLED: 'Cancelled', NO_SHOW: 'Missed', TRANSFERRED: 'Referred to another service' })[s];
