import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Flex, Typography, theme } from 'antd';
import { MegaphoneIcon } from '../../design-system/icons';
import { LoadTag, TokenCode, formatMinutes, queueLoad } from '../../design-system';
import { useCallNext } from '../queues/queueApi';

// One queue, readable at a glance: how many are waiting, who is being served, who's next.
export default function ServiceQueueCard({ service }) {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const callNext = useCallNext();
  const load = queueLoad(service.estimatedWaitMinutes);
  const now = service.nowServing[0];
  const next = service.upNext[0];

  return (
    <Card
      hoverable
      onClick={() => navigate(`/app/queues?service=${service.id}`)}
      style={{ height: '100%' }}
      styles={{ body: { display: 'flex', flexDirection: 'column', gap: 14, height: '100%' } }}
    >
      <Flex justify="space-between" align="center" gap={8}>
        <Link to={`/app/queues?service=${service.id}`} onClick={(e) => e.stopPropagation()} style={{ fontWeight: 500, fontSize: 14 }}>
          {service.name}
        </Link>
        <LoadTag load={load} />
      </Flex>

      <Flex align="baseline" gap={6}>
        <span style={{ fontSize: 34, fontWeight: 600, lineHeight: 1 }}>{service.waitingCount}</span>
        <Typography.Text type="secondary">waiting · about {formatMinutes(service.estimatedWaitMinutes)}</Typography.Text>
      </Flex>

      <Flex vertical gap={6} style={{ fontSize: 12 }}>
        <Flex justify="space-between">
          <Typography.Text type="secondary">Now serving</Typography.Text>
          {now ? (
            <span>
              <TokenCode code={now.displayCode} size="sm" color={now.status === 'CALLED' ? token.colorWarningText : undefined} />
              {now.room && <Typography.Text type="secondary"> · {now.room}</Typography.Text>}
            </span>
          ) : (
            <Typography.Text type="secondary">—</Typography.Text>
          )}
        </Flex>
        <Flex justify="space-between">
          <Typography.Text type="secondary">Next in line</Typography.Text>
          {next ? <TokenCode code={next.displayCode} size="sm" color={token.colorText} /> : <Typography.Text type="secondary">—</Typography.Text>}
        </Flex>
      </Flex>

      <Button
        block
        icon={<MegaphoneIcon />}
        style={{ marginTop: 'auto' }}
        disabled={!service.waitingCount}
        loading={callNext.isPending}
        onClick={(e) => {
          e.stopPropagation();
          callNext.mutate(service.id);
        }}
      >
        Call next
      </Button>
    </Card>
  );
}
