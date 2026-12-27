import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Drawer, Dropdown, Flex, Grid, Layout, Menu, Tooltip, Typography, theme } from 'antd';
import {
  BellOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { BrandMark, LiveBadge, RoleTag, UserAvatar, layout, termsFor, useTerms } from '../design-system';
import { logout, selectUser } from '../features/auth/authSlice';
import NotificationBell from '../features/notifications/NotificationBell';
import { useLiveUpdates } from '../features/notifications/useLiveUpdates';
import { setSiderCollapsed } from '../app/uiSlice';
import { navFor } from '../app/navigation';

const { Sider, Header, Content } = Layout;

function SideMenu({ onNavigate }) {
  const user = useSelector(selectUser);
  const terms = useTerms();
  const location = useLocation();
  const navigate = useNavigate();
  const groups = navFor(user.role);
  const all = groups.flatMap((g) => g.items);
  const selected = all.filter((i) => location.pathname.startsWith(i.path)).sort((a, b) => b.path.length - a.path.length)[0];

  const toItem = (i) => ({ key: i.key, icon: <i.icon />, label: i.label(terms) });
  // Group headings only help when there is more than one group (admins).
  const items =
    groups.length > 1 ? groups.map((g) => ({ type: 'group', key: g.key, label: g.label, children: g.items.map(toItem) })) : all.map(toItem);

  const onClick = ({ key }) => {
    navigate(all.find((i) => i.key === key).path);
    onNavigate?.();
  };

  return (
    <nav aria-label="Main">
      <Menu mode="inline" items={items} selectedKeys={selected ? [selected.key] : []} onClick={onClick} style={{ borderInlineEnd: 0 }} />
    </nav>
  );
}

function OrgBadge({ collapsed }) {
  const user = useSelector(selectUser);
  const { token } = theme.useToken();
  if (!user.organization || collapsed) return null;
  const { icon: Icon, label } = termsFor(user.organization.industry);
  return (
    <Flex
      gap={10}
      align="center"
      style={{ margin: '4px 16px 12px', padding: '10px 12px', borderRadius: token.borderRadiusLG, background: token.colorFillQuaternary }}
    >
      <Icon style={{ fontSize: 18, color: token.colorPrimary }} />
      <div style={{ minWidth: 0 }}>
        <Typography.Text strong ellipsis style={{ display: 'block', fontSize: 13 }}>
          {user.organization.name}
        </Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {label}
        </Typography.Text>
      </div>
    </Flex>
  );
}

export default function AppLayout() {
  useLiveUpdates();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useSelector(selectUser);
  const { siderCollapsed, liveStatus } = useSelector((s) => s.ui);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.lg;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { token } = theme.useToken();

  const onLogout = async () => {
    await dispatch(logout());
    qc.clear();
    navigate('/login');
  };

  const userMenu = {
    items: [
      {
        key: 'header',
        type: 'group',
        label: (
          <div style={{ padding: '4px 0' }}>
            <Typography.Text strong style={{ display: 'block' }}>
              {user.name}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {user.email}
            </Typography.Text>
          </div>
        ),
      },
      { type: 'divider' },
      { key: 'profile', icon: <UserOutlined />, label: 'My profile', onClick: () => navigate('/app/profile') },
      { key: 'notifications', icon: <BellOutlined />, label: 'Notifications', onClick: () => navigate('/app/notifications') },
      { type: 'divider' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Sign out', danger: true, onClick: onLogout },
    ],
  };

  const brand = (collapsed) => (
    <Flex align="center" justify={collapsed ? 'center' : 'flex-start'} style={{ height: layout.headerHeight, padding: collapsed ? 0 : '0 24px' }}>
      <BrandMark size={30} showName={!collapsed} />
    </Flex>
  );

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
          {brand(false)}
          <OrgBadge />
          <SideMenu onNavigate={() => setDrawerOpen(false)} />
        </Drawer>
      ) : (
        <Sider
          width={layout.siderWidth}
          collapsedWidth={layout.siderCollapsedWidth}
          collapsed={siderCollapsed}
          trigger={null}
          style={{
            borderInlineEnd: `1px solid ${token.colorBorderSecondary}`,
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflow: 'auto',
          }}
          className="qless-sider-scroll"
        >
          {brand(siderCollapsed)}
          <OrgBadge collapsed={siderCollapsed} />
          <SideMenu />
        </Sider>
      )}

      <Layout>
        <Header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            paddingInline: isMobile ? 12 : 24,
          }}
        >
          <Button
            type="text"
            aria-label="Toggle navigation"
            icon={isMobile ? <MenuOutlined /> : siderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => (isMobile ? setDrawerOpen(true) : dispatch(setSiderCollapsed(!siderCollapsed)))}
          />
          {isMobile && <BrandMark size={26} showName={false} />}

          <Flex align="center" gap={isMobile ? 4 : 12} style={{ marginInlineStart: 'auto' }}>
            {!isMobile && (
              <Tooltip title={liveStatus === 'connected' ? 'Screens update automatically — no need to refresh' : 'Reconnecting…'}>
                <div className={liveStatus === 'connected' ? 'qless-live' : 'qless-live is-offline'}>
                  <LiveBadge text={liveStatus === 'connected' ? 'Live' : 'Offline'} />
                </div>
              </Tooltip>
            )}
            <NotificationBell />
            <Dropdown menu={userMenu} trigger={['click']} placement="bottomRight">
              <Flex align="center" gap={10} style={{ cursor: 'pointer', paddingInlineStart: 4 }} role="button" tabIndex={0} aria-haspopup="menu">
                <UserAvatar name={user.name} />
                {screens.md && (
                  <Flex vertical style={{ lineHeight: 1.25 }}>
                    <Typography.Text strong style={{ fontSize: 13 }}>
                      {user.name}
                    </Typography.Text>
                    <span>
                      <RoleTag role={user.role} title={user.title} />
                    </span>
                  </Flex>
                )}
              </Flex>
            </Dropdown>
          </Flex>
        </Header>

        <Content id="main" tabIndex={-1} style={{ padding: isMobile ? 16 : layout.pagePadding }}>
          <div style={{ maxWidth: layout.contentMaxWidth, margin: '0 auto' }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
