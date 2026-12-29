import { useMutation, useQuery } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { api } from '../../lib/api';
import { setCredentials, setUser } from './authSlice';

const useSessionMutation = (path) => {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: (body) => api.post(path, body).then((r) => r.data),
    onSuccess: (data) => dispatch(setCredentials(data)),
  });
};

export const useLogin = () => useSessionMutation('/auth/login');
export const useRegister = () => useSessionMutation('/auth/register');
export const useChangePassword = () => useSessionMutation('/auth/change-password');
export const useDemoLogin = () => useSessionMutation('/auth/demo');

// Whether this server offers one-click demo sign-in (on locally and on the public demo).
export const useDemoStatus = () =>
  useQuery({
    queryKey: ['auth', 'demo'],
    queryFn: () => api.get('/auth/demo').then((r) => r.data.enabled),
    staleTime: Infinity,
    retry: false,
  });

export const useUpdateProfile = () => {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: (body) => api.patch('/auth/me', body).then((r) => r.data.user),
    onSuccess: (user) => dispatch(setUser(user)),
  });
};
