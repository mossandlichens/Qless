import { useState } from 'react';
import { App, Avatar, Button, Card, Drawer, Flex, Form, Input, InputNumber, Switch, Table, Tag, Tooltip, Typography } from 'antd';
import { AppstoreOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { EmptyState, PageHeader, ToneTag, UserAvatar, useTerms } from '../../design-system';
import { useServices } from '../queues/queueApi';
import { useSaveService } from './adminApi';

function ServiceDrawer({ service, open, onClose }) {
  const [form] = Form.useForm();
  const terms = useTerms();
  const save = useSaveService();
  const isNew = !service?.id;

  const onFinish = (values) => save.mutate({ id: service?.id, ...values }, { onSuccess: onClose });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size={460}
      destroyOnHidden
      title={isNew ? `New ${terms.service.toLowerCase()}` : `Edit ${service.name}`}
      footer={
        <Flex justify="flex-end" gap={8}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={save.isPending} onClick={() => form.submit()}>
            {isNew ? 'Create' : 'Save changes'}
          </Button>
        </Flex>
      }
    >
      <Form form={form} layout="vertical" requiredMark="optional" onFinish={onFinish} initialValues={service ?? { avgServiceMinutes: 10 }}>
        <Form.Item name="name" label="Name" rules={[{ required: true, min: 2, message: 'Enter a name' }]}>
          <Input placeholder={`e.g. ${terms.service === 'Department' ? 'Radiology' : 'Express service'}`} />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} maxLength={500} showCount placeholder={`What ${terms.customers.toLowerCase()} come here for`} />
        </Form.Item>
        <Flex gap={16}>
          <Form.Item
            name="prefix"
            label="Token prefix"
            tooltip="Shown before the number, e.g. RD-014"
            style={{ flex: 1 }}
            normalize={(v) => v?.toUpperCase()}
            rules={[{ required: true, pattern: /^[A-Za-z]{1,3}$/, message: '1–3 letters' }]}
          >
            <Input maxLength={3} placeholder="RD" />
          </Form.Item>
          <Form.Item
            name="avgServiceMinutes"
            label="Avg. time per visit"
            tooltip="Used to estimate waiting times"
            style={{ flex: 1 }}
            rules={[{ required: true, message: 'Required' }]}
          >
            <InputNumber min={1} max={240} suffix="min" style={{ width: '100%' }} />
          </Form.Item>
        </Flex>
      </Form>
    </Drawer>
  );
}

export default function ServicesPage() {
  const terms = useTerms();
  const { modal } = App.useApp();
  const { data = [], isLoading } = useServices();
  const save = useSaveService();
  const [editing, setEditing] = useState(null);

  const toggle = (s) =>
    s.isActive
      ? modal.confirm({
          title: `Deactivate ${s.name}?`,
          content: `New tokens can't be issued for it. Existing history is kept and you can reactivate it any time.`,
          okText: 'Deactivate',
          okButtonProps: { danger: true },
          onOk: () => save.mutateAsync({ id: s.id, isActive: false }),
        })
      : save.mutate({ id: s.id, isActive: true });

  return (
    <>
      <PageHeader
        icon={AppstoreOutlined}
        title={terms.services}
        subtitle={`Each ${terms.service.toLowerCase()} runs its own queue with its own token prefix.`}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>
            Add {terms.service.toLowerCase()}
          </Button>
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <Table
          rowKey="id"
          loading={isLoading}
          dataSource={data}
          pagination={false}
          scroll={{ x: 'max-content' }}
          locale={{ emptyText: <EmptyState title={`No ${terms.services.toLowerCase()} yet`} /> }}
          columns={[
            {
              title: terms.service,
              dataIndex: 'name',
              render: (n, s) => (
                <div style={{ maxWidth: 380 }}>
                  <Typography.Text strong>{n}</Typography.Text>
                  <Typography.Paragraph type="secondary" ellipsis style={{ margin: 0, fontSize: 12 }}>
                    {s.description}
                  </Typography.Paragraph>
                </div>
              ),
            },
            { title: 'Prefix', dataIndex: 'prefix', render: (p) => <ToneTag tone="geekblue">{p}</ToneTag> },
            { title: 'Avg. time', dataIndex: 'avgServiceMinutes', render: (m) => `${m} min` },
            {
              title: terms.providers,
              dataIndex: 'providers',
              render: (ps) =>
                ps.length ? (
                  <Tooltip title={ps.map((p) => p.name).join(', ')}>
                    <Avatar.Group max={{ count: 4 }} size="small">
                      {ps.map((p) => (
                        <UserAvatar key={p.id} name={p.name} size="small" />
                      ))}
                    </Avatar.Group>
                  </Tooltip>
                ) : (
                  <Typography.Text type="danger">None assigned</Typography.Text>
                ),
            },
            { title: 'Tokens issued', dataIndex: ['_count', 'tokens'], responsive: ['lg'] },
            {
              title: 'Active',
              dataIndex: 'isActive',
              render: (a, s) => <Switch checked={a} size="small" onChange={() => toggle(s)} aria-label={`Toggle ${s.name}`} />,
            },
            {
              title: '',
              key: 'edit',
              align: 'right',
              render: (_, s) => (
                <Button type="text" icon={<EditOutlined />} onClick={() => setEditing(s)}>
                  Edit
                </Button>
              ),
            },
          ]}
        />
      </Card>
      <ServiceDrawer key={editing?.id ?? 'new'} service={editing} open={!!editing} onClose={() => setEditing(null)} />
    </>
  );
}
