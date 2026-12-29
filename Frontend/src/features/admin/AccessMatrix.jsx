import { Table, Typography, theme } from 'antd';
import { CheckCircleFilled, MinusOutlined } from '@ant-design/icons';
import { RoleTag, useTerms } from '../../design-system';

// Documents what each role can do – mirrors the backend's authorize() rules.
const CAPABILITIES = [
  { key: 'book', label: 'Book tokens online and track them', roles: ['CUSTOMER'] },
  { key: 'walkin', label: 'Issue walk-in tokens', roles: ['ADMIN', 'RECEPTIONIST'] },
  { key: 'allq', label: 'Operate every queue', roles: ['ADMIN', 'RECEPTIONIST'] },
  { key: 'ownq', label: 'Call, serve and complete in own queue', roles: ['ADMIN', 'RECEPTIONIST', 'PROVIDER'] },
  { key: 'refer', label: 'Refer to another service', roles: ['ADMIN', 'RECEPTIONIST', 'PROVIDER'] },
  { key: 'priority', label: 'Set priority and cancel tokens', roles: ['ADMIN', 'RECEPTIONIST'] },
  { key: 'analytics', label: 'View analytics overview', roles: ['ADMIN', 'RECEPTIONIST'] },
  { key: 'services', label: 'Manage services', roles: ['ADMIN'] },
  { key: 'staff', label: 'Manage staff and access', roles: ['ADMIN'] },
  { key: 'reset', label: "Reset a staff member's password", roles: ['ADMIN'] },
  { key: 'ownpw', label: 'Change own password', roles: ['ADMIN', 'RECEPTIONIST', 'PROVIDER', 'CUSTOMER'] },
  { key: 'org', label: 'Edit organization settings', roles: ['ADMIN'] },
];
const ROLES = ['ADMIN', 'RECEPTIONIST', 'PROVIDER', 'CUSTOMER'];

export default function AccessMatrix() {
  const { token } = theme.useToken();
  const terms = useTerms();
  return (
    <Table
      size="small"
      rowKey="key"
      pagination={false}
      dataSource={CAPABILITIES}
      scroll={{ x: 'max-content' }}
      columns={[
        { title: 'Capability', dataIndex: 'label', render: (l) => <Typography.Text>{l.replace('services', terms.services.toLowerCase())}</Typography.Text> },
        ...ROLES.map((role) => ({
          title: <RoleTag role={role} />,
          key: role,
          align: 'center',
          render: (_, c) =>
            c.roles.includes(role) ? (
              <CheckCircleFilled role="img" style={{ color: token.colorSuccess }} aria-label="Allowed" />
            ) : (
              <MinusOutlined style={{ color: token.colorTextQuaternary }} aria-label="Not allowed" />
            ),
        })),
      ]}
    />
  );
}
