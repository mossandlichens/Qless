import { CirclePlusIcon, ClipboardListIcon, HouseIcon, IdCardIcon, LayoutGridIcon, ListOrderedIcon, SearchIcon, SettingsIcon, TagsIcon, UsersIcon } from '../design-system/icons';

// Single source of truth for role-based navigation. The sidebar, route guards
// and "home" redirects all read from here, so adding a page means one entry.
// Keep each role's sidebar short: only the screens they use every day.
// Profile and notifications live in the account menu.
export const NAV_GROUPS = [
  {
    key: 'daily',
    label: 'Daily work',
    items: [
      { key: 'overview', path: '/app/overview', label: () => 'Dashboard', icon: HouseIcon, roles: ['ADMIN'] },
      { key: 'front-desk', path: '/app/front-desk', label: () => 'Front desk', icon: IdCardIcon, roles: ['ADMIN', 'RECEPTIONIST'] },
      { key: 'my-queue', path: '/app/my-queue', label: () => 'My queue', icon: ClipboardListIcon, roles: ['PROVIDER'] },
      { key: 'queues', path: '/app/queues', label: () => 'Queues', icon: ListOrderedIcon, roles: ['ADMIN', 'RECEPTIONIST'] },
      { key: 'tokens', path: '/app/tokens', label: () => 'Find a token', icon: SearchIcon, roles: ['ADMIN', 'RECEPTIONIST'] },
      { key: 'book', path: '/app/book', label: () => 'Book a token', icon: CirclePlusIcon, roles: ['CUSTOMER'] },
      { key: 'my-tokens', path: '/app/my-tokens', label: () => 'My tokens', icon: TagsIcon, roles: ['CUSTOMER'] },
    ],
  },
  {
    key: 'setup',
    label: 'Setup',
    items: [
      { key: 'services', path: '/app/services', label: (t) => t.services, icon: LayoutGridIcon, roles: ['ADMIN'] },
      { key: 'staff', path: '/app/staff', label: () => 'Staff', icon: UsersIcon, roles: ['ADMIN'] },
      { key: 'settings', path: '/app/settings', label: () => 'Settings', icon: SettingsIcon, roles: ['ADMIN'] },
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
