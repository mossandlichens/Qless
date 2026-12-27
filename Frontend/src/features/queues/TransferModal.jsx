import { Form, Input, Modal, Select, Typography } from 'antd';
import { ShareAltOutlined } from '@ant-design/icons';
import { useTerms } from '../../design-system';
import { useServices, useTransfer } from './queueApi';

// Refers a customer to another service (e.g. doctor → laboratory).
// They keep their place with priority in the new queue.
export default function TransferModal({ token, open, onClose }) {
  const [form] = Form.useForm();
  const terms = useTerms();
  const { data: services = [] } = useServices();
  const transfer = useTransfer();

  const onOk = async () => {
    const values = await form.validateFields();
    transfer.mutate({ id: token.id, ...values }, { onSuccess: () => { form.resetFields(); onClose(); } });
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      onOk={onOk}
      confirmLoading={transfer.isPending}
      okText="Refer"
      okButtonProps={{ icon: <ShareAltOutlined /> }}
      title={`Refer ${token?.displayCode ?? ''} to another ${terms.service.toLowerCase()}`}
      destroyOnHidden
    >
      <Typography.Paragraph type="secondary">
        {token?.customerName} will get a new priority token in the selected {terms.service.toLowerCase()} and be notified.
      </Typography.Paragraph>
      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item name="serviceId" label={terms.service} rules={[{ required: true, message: `Choose a ${terms.service.toLowerCase()}` }]}>
          <Select
            placeholder={`Select ${terms.service.toLowerCase()}`}
            options={services.filter((s) => s.id !== token?.serviceId).map((s) => ({ value: s.id, label: `${s.name} (${s.prefix})` }))}
          />
        </Form.Item>
        <Form.Item name="notes" label="Reason / instructions" initialValue={token?.notes ?? undefined}>
          <Input.TextArea rows={3} maxLength={1000} showCount placeholder="e.g. Complete blood count and lipid panel" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
