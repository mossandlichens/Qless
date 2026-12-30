import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CircleCheckBigIcon, MinusIcon } from '../../design-system/icons';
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
  { key: 'ownpw', label: 'Change own password', roles: ['ADMIN', 'RECEPTIONIST', 'PROVIDER', 'CUSTOMER'] },
  { key: 'org', label: 'Edit organization settings', roles: ['ADMIN'] },
];
const ROLES = ['ADMIN', 'RECEPTIONIST', 'PROVIDER', 'CUSTOMER'];

export default function AccessMatrix() {
  const terms = useTerms();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">Capability</TableHead>
          {ROLES.map((role) => (
            <TableHead key={role} className="text-center">
              <RoleTag role={role} />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {CAPABILITIES.map((c) => (
          <TableRow key={c.key}>
            <TableCell className="pl-4">{c.label.replace('services', terms.services.toLowerCase())}</TableCell>
            {ROLES.map((role) => (
              <TableCell key={role} className="text-center">
                {c.roles.includes(role) ? (
                  <CircleCheckBigIcon role="img" aria-label="Allowed" className="inline size-4 text-primary" />
                ) : (
                  <MinusIcon role="img" aria-label="Not allowed" className="inline size-4 text-muted-foreground" />
                )}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
