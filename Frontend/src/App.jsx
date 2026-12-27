import { Suspense, lazy, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Flex, Spin } from 'antd';
import AppLayout from './layouts/AppLayout';
import RequireAuth from './features/auth/RequireAuth';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import { restoreSession, selectUser } from './features/auth/authSlice';
import { ROUTE_ROLES, homePathFor } from './app/navigation';

// Pages load on demand so each role only downloads what it uses.
const OverviewPage = lazy(() => import('./features/admin/OverviewPage'));
const ServicesPage = lazy(() => import('./features/admin/ServicesPage'));
const StaffPage = lazy(() => import('./features/admin/StaffPage'));
const SettingsPage = lazy(() => import('./features/admin/SettingsPage'));
const FrontDeskPage = lazy(() => import('./features/frontdesk/FrontDeskPage'));
const TodayTokensPage = lazy(() => import('./features/frontdesk/TodayTokensPage'));
const QueuesPage = lazy(() => import('./features/queues/QueuesPage'));
const ProviderQueuePage = lazy(() => import('./features/provider/ProviderQueuePage'));
const BookPage = lazy(() => import('./features/customer/BookPage'));
const MyTokensPage = lazy(() => import('./features/customer/MyTokensPage'));
const TokenDetailPage = lazy(() => import('./features/customer/TokenDetailPage'));
const NotificationsPage = lazy(() => import('./features/notifications/NotificationsPage'));
const ProfilePage = lazy(() => import('./features/profile/ProfilePage'));
const DisplayBoardPage = lazy(() => import('./features/display/DisplayBoardPage'));

// Role-gated routes. Roles come from app/navigation so the menu and guards never disagree.
const PAGES = [
  ['overview', OverviewPage],
  ['front-desk', FrontDeskPage],
  ['my-queue', ProviderQueuePage],
  ['queues', QueuesPage],
  ['tokens', TodayTokensPage],
  ['book', BookPage],
  ['my-tokens', MyTokensPage],
  ['services', ServicesPage],
  ['staff', StaffPage],
  ['settings', SettingsPage],
  ['notifications', NotificationsPage],
  ['profile', ProfilePage],
];

const FullPageSpin = () => (
  <Flex justify="center" align="center" style={{ minHeight: '60vh' }}>
    <Spin size="large" />
  </Flex>
);

function Home() {
  const user = useSelector(selectUser);
  return <Navigate to={user ? homePathFor(user.role) : '/login'} replace />;
}

function GuestOnly({ children }) {
  const user = useSelector(selectUser);
  return user ? <Navigate to={homePathFor(user.role)} replace /> : children;
}

export default function App() {
  const dispatch = useDispatch();
  const status = useSelector((s) => s.auth.status);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'loading') return <FullPageSpin />;

  return (
    <Suspense fallback={<FullPageSpin />}>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnly>
              <RegisterPage />
            </GuestOnly>
          }
        />
        <Route path="/display/:organizationId" element={<DisplayBoardPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Home />} />
            {PAGES.map(([key, Page]) => (
              <Route key={key} element={<RequireAuth roles={ROUTE_ROLES[key]} />}>
                <Route path={key} element={<Page />} />
              </Route>
            ))}
            <Route element={<RequireAuth roles={ROUTE_ROLES['my-tokens']} />}>
              <Route path="my-tokens/:id" element={<TokenDetailPage />} />
            </Route>
            <Route path="*" element={<Home />} />
          </Route>
        </Route>
        <Route path="*" element={<Home />} />
      </Routes>
    </Suspense>
  );
}
