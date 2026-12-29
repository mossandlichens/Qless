import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Drawer, Dropdown, Flex, Grid, Layout, Menu, Segmented, Tooltip, Typography, theme } from 'antd';
import {
  BellOutlined,
  DownOutlined,
  LogoutOutlined,
  MenuOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { BrandMark, LiveBadge, UserAvatar, layout, useTerms } from '../design-system';
import { logout, selectUser } from '../features/auth/authSlice';
import NotificationBell from '../features/notifications/NotificationBell';
import { useLiveUpdates } from '../features/notifications/useLiveUpdates';
import { setTheme } from '../app/uiSlice';
import { navFor } from '../app/navigation';

const { Sider, Header, Content } = Layout;

// One flat list: daily screens first, a divider, then setup (admins only).
function SideMenu({ onNavigate }) {
  const user = useSelector(selectUser);
  const terms = useTerms();
  const location = useLocation();
  const navigate = useNavigate();
  const groups = navFor(user.role);
  const all = groups.flatMap((g) => g.items);
  const selected = all.filter((i) => location.pathname.startsWith(i.path)).sort((a, b) => b.path.length - a.path.length)[0];

  const items = groups.flatMap((g, gi) => [
    ...(gi > 0 ? [{ type: 'divider', key: `divider-${g.key}`, style: { margin: '8px 16px' } }] : []),
    ...g.items.map((i) => ({ key: i.key, icon: <i.icon />, label: i.label(terms) })),
  ]);

  const onClick = ({ key }) => {
    navigate(all.find((i) => i.key === key).path);
    onNavigate?.();
  };

  return (
    <nav aria-label="Main">
      <Menu
        mode="inline"
        items={items}
        selectedKeys={selected ? [selected.key] : []}
        onClick={onClick}
        style={{ borderInlineEnd: 0 }}
      />
    </nav>
  );
}

function useAccountMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const onLogout = async () => {
    await dispatch(logout());
    qc.clear();
    navigate('/login');
  };
  return [
    { key: 'profile', icon: <UserOutlined />, label: 'My profile', onClick: () => navigate('/app/profile') },
    { key: 'notifications', icon: <BellOutlined />, label: 'Notifications', onClick: () => navigate('/app/notifications') },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Sign out', danger: true, onClick: onLogout },
  ];
}

// Live-updates status: reassures staff that screens refresh on their own.
function LiveStatus() {
  const live = useSelector((s) => s.ui.liveStatus) === 'connected';
  return (
    <Tooltip title={live ? 'Screens update automatically, no need to refresh' : 'Reconnecting…'}>
      <div className={live ? 'qless-live' : 'qless-live is-offline'}>
        <LiveBadge text={live ? 'Live updates on' : 'Reconnecting…'} />
      </div>
    </Tooltip>
  );
}

// Bottom of the sidebar: theme and the signed-in person.
function SiderFooter() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const themeMode = useSelector((s) => s.ui.themeMode);
  const { token } = theme.useToken();
  const accountItems = useAccountMenu();

  return (
    <Flex vertical gap={14} style={{ padding: '16px 16px 20px', borderTop: `1px solid ${token.colorBorderSecondary}` }}>
      <div>
        <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }} id="theme-label">
          Theme
        </Typography.Text>
        <Segmented
          block
          aria-labelledby="theme-label"
          value={themeMode}
          onChange={(v) => dispatch(setTheme(v))}
          options={[
            { value: 'light', label: 'Light', icon: <SunOutlined /> },
            { value: 'dark', label: 'Dark', icon: <MoonOutlined /> },
          ]}
        />
      </div>

      <Dropdown menu={{ items: accountItems }} trigger={['click']} placement="topLeft">
        <button type="button" className="qless-account" aria-haspopup="menu">
          <UserAvatar name={user.name} />
          <span style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
            <Typography.Text strong ellipsis style={{ display: 'block', fontSize: 13 }}>
              {user.name}
            </Typography.Text>
            <Typography.Text type="secondary" ellipsis style={{ display: 'block', fontSize: 12 }}>
              {user.organization?.name ?? user.email}
            </Typography.Text>
          </span>
          <DownOutlined style={{ fontSize: 10, color: token.colorTextTertiary }} />
        </button>
      </Dropdown>
    </Flex>
  );
}

function SiderBody({ onNavigate }) {
  return (
    <Flex vertical style={{ height: '100%' }}>
      <Flex align="center" style={{ height: layout.headerHeight, padding: '0 24px', flexShrink: 0 }}>
        <BrandMark size={30} />
      </Flex>
      <div style={{ flex: 1, overflowY: 'auto', paddingTop: 4 }} className="qless-sider-scroll">
        <SideMenu onNavigate={onNavigate} />
      </div>
      <SiderFooter />
    </Flex>
  );
}

export default function AppLayout() {
  useLiveUpdates();
  const user = useSelector(selectUser);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.lg;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { token } = theme.useToken();
  const accountItems = useAccountMenu();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <a href="#main" className="qless-skip">
        Skip to main content
      </a>
      {isMobile ? (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          size={layout.siderWidth + 32}
          closable={false}
          styles={{ body: { padding: 0 } }}
        >
          <SiderBody onNavigate={() => setDrawerOpen(false)} />
        </Drawer>
      ) : (
        <Sider
          width={layout.siderWidth}
          style={{ borderInlineEnd: `1px solid ${token.colorBorderSecondary}`, position: 'sticky', top: 0, height: '100vh' }}
        >
          <SiderBody />
        </Sider>
      )}

      <Layout>
        {/* Desktop: a slim bar for live status and notifications, top right where people look for them. */}
        {!isMobile && (
          <Header
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 20,
              height: layout.headerHeight,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 16,
              paddingInline: 40,
              background: token.colorBgLayout,
              borderBottom: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <LiveStatus />
            <NotificationBell />
          </Header>
        )}
        {/* Phones get a slim bar for the menu. */}
        {isMobile && (
          <Header
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderBottom: `1px solid ${token.colorBorderSecondary}`,
              paddingInline: 12,
            }}
          >
            <Button type="text" aria-label="Toggle navigation" icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} />
            <BrandMark size={26} showName={false} />
            <Flex align="center" gap={4} style={{ marginInlineStart: 'auto' }}>
              <NotificationBell />
              <Dropdown menu={{ items: accountItems }} trigger={['click']} placement="bottomRight">
                <button
                  type="button"
                  className="qless-account is-compact"
                  aria-haspopup="menu"
                  aria-label={`Account: ${user.name}`}
                >
                  <UserAvatar name={user.name} />
                </button>
              </Dropdown>
            </Flex>
          </Header>
        )}

        <Content id="main" tabIndex={-1} style={{ padding: isMobile ? 16 : '28px 40px 40px' }}>
          <div style={{ maxWidth: layout.contentMaxWidth, margin: '0 auto' }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
