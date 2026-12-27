import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then((r) => r.data),
  });

const useInvalidatingMutation = (mutationFn) => {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });
};

export const useMarkAllRead = () => useInvalidatingMutation(() => api.patch('/notifications/read-all'));
export const useMarkRead = () => useInvalidatingMutation((id) => api.patch(`/notifications/${id}/read`));
