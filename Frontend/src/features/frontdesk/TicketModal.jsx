import { Button, Divider, Flex, Modal, Typography, theme } from 'antd';
import { CircleCheckBigIcon, PrinterIcon } from '../../design-system/icons';
import { useSelector } from 'react-redux';
import { PriorityTag, TokenCode, formatMinutes, formatTime } from '../../design-system';

// Confirmation shown after issuing a walk-in, styled like the paper ticket it prints.
export default function TicketModal({ token, onClose }) {
  const { token: t } = theme.useToken();
  const org = useSelector((s) => s.auth.user?.organization);
  return (
    <Modal
      open={!!token}
      onCancel={onClose}
      width={380}
      title={
        <Flex align="center" gap={8}>
          <CircleCheckBigIcon style={{ color: t.colorSuccess }} /> Token issued
        </Flex>
      }
      footer={[
        <Button key="print" icon={<PrinterIcon />} onClick={() => window.print()}>
          Print ticket
        </Button>,
        <Button key="done" type="primary" onClick={onClose}>
          Done
        </Button>,
      ]}
    >
      {token && (
        <div
          id="qless-ticket"
          style={{ border: `1px dashed ${t.colorBorder}`, borderRadius: t.borderRadiusLG, padding: 24, textAlign: 'center', marginTop: 12 }}
        >
          <Typography.Text type="secondary" style={{ fontSize: 12, letterSpacing: '0.08em' }}>
            {org?.name?.toUpperCase()}
          </Typography.Text>
          <div style={{ margin: '8px 0 4px' }}>
            <Typography.Text strong>{token.service.name}</Typography.Text>
          </div>
          <div style={{ margin: '16px 0' }}>
            <TokenCode code={token.displayCode} size="xl" />
          </div>
          <PriorityTag priority={token.priority} />
          <Typography.Title level={5} style={{ margin: '12px 0 0' }}>
            {token.customerName}
          </Typography.Title>
          <Divider dashed style={{ margin: '16px 0' }} />
          <Flex justify="space-around">
            <div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Position
              </Typography.Text>
              <div style={{ fontWeight: 500, fontSize: 18 }}>#{token.position}</div>
            </div>
            <div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Est. wait
              </Typography.Text>
              <div style={{ fontWeight: 500, fontSize: 18 }}>{formatMinutes(token.estimatedWaitMinutes)}</div>
            </div>
            <div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Issued
              </Typography.Text>
              <div style={{ fontWeight: 500, fontSize: 18 }}>{formatTime(token.createdAt)}</div>
            </div>
          </Flex>
          <Typography.Paragraph type="secondary" style={{ fontSize: 12, margin: '16px 0 0' }}>
            Please watch the display screen. Your number will be called.
          </Typography.Paragraph>
        </div>
      )}
    </Modal>
  );
}
