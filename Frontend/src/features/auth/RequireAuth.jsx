import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '../../design-system';
import { selectUser } from './authSlice';
import { homePathFor } from '../../app/navigation';

export default function RequireAuth({ roles }) {
  const user = useSelector(selectUser);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <EmptyState
        className="mt-8"
        title="You don't have access to this page"
        description="Your role doesn't include this area. Ask your administrator if you think this is a mistake."
        action={<Button onClick={() => navigate(homePathFor(user.role))}>Go to my dashboard</Button>}
      />
    );
  }
  return <Outlet />;
}
