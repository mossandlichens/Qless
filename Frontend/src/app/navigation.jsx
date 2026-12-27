import {
  AppstoreOutlined,
  HomeOutlined,
  IdcardOutlined,
  OrderedListOutlined,
  PlusCircleOutlined,
  SearchOutlined,
  SettingOutlined,
  SolutionOutlined,
  TagsOutlined,
  TeamOutlined,
} from '@ant-design/icons';

// Single source of truth for role-based navigation. The sidebar, route guards
// and "home" redirects all read from here, so adding a page means one entry.
// Keep each role's sidebar short: only the screens they use every day.
// Profile and notifications live in the account menu.
export const NAV_GROUPS = [
  {
    key: 'daily',
    label: 'Daily work',
    items: [
      { key: 'overview', path: '/app/overview', label: () => 'Dashboard', icon: HomeOutlined, roles: ['ADMIN'] },
      { key: 'front-desk', path: '/app/front-desk', label: () => 'Front desk', icon: IdcardOutlined, roles: ['ADMIN', 'RECEPTIONIST'] },
      { key: 'my-queue', path: '/app/my-queue', label: () => 'My queue', icon: SolutionOutlined, roles: ['PROVIDER'] },
      { key: 'queues', path: '/app/queues', label: () => 'Queues', icon: OrderedListOutlined, roles: ['ADMIN', 'RECEPTIONIST'] },
      { key: 'tokens', path: '/app/tokens', label: () => 'Find a token', icon: SearchOutlined, roles: ['ADMIN', 'RECEPTIONIST'] },
      { key: 'book', path: '/app/book', label: () => 'Book a token', icon: PlusCircleOutlined, roles: ['CUSTOMER'] },
      { key: 'my-tokens', path: '/app/my-tokens', label: () => 'My tokens', icon: TagsOutlined, roles: ['CUSTOMER'] },
    ],
  },
  {
    key: 'setup',
    label: 'Setup',
    items: [
      { key: 'services', path: '/app/services', label: (t) => t.services, icon: AppstoreOutlined, roles: ['ADMIN'] },
      { key: 'staff', path: '/app/staff', label: () => 'Staff', icon: TeamOutlined, roles: ['ADMIN'] },
      { key: 'settings', path: '/app/settings', label: () => 'Settings', icon: SettingOutlined, roles: ['ADMIN'] },
    ],
  },
];

// Pages reachable from the account menu rather than the sidebar.
const MENU_PAGES = {
  notifications: undefined,
  profile: undefined,
};

export const ROUTE_ROLES = {
  ...MENU_PAGES,
  ...Object.fromEntries(NAV_GROUPS.flatMap((g) => g.items).map((i) => [i.key, i.roles])),
};

const HOME = { ADMIN: '/app/overview', RECEPTIONIST: '/app/front-desk', PROVIDER: '/app/my-queue', CUSTOMER: '/app/book' };
export const homePathFor = (role) => HOME[role] ?? '/login';

export const navFor = (role) =>
  NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => !i.roles || i.roles.includes(role)) })).filter((g) => g.items.length);
