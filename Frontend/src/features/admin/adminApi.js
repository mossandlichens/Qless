import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { api, errorMessage } from '../../lib/api';

export const useAnalytics = () =>
  useQuery({ queryKey: ['analytics'], queryFn: () => api.get('/analytics/overview').then((r) => r.data), refetchInterval: 60_000 });

export const useStaff = (filters) =>
  useQuery({ queryKey: ['staff', filters], queryFn: () => api.get('/staff', { params: filters }).then((r) => r.data.staff), placeholderData: (p) => p });

export const useOrganization = () =>
  useQuery({ queryKey: ['organization'], queryFn: () => api.get('/organizations/mine').then((r) => r.data.organization) });

const useAdminMutation = (fn, keys, success) => {
  const qc = useQueryClient();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      message.success(success);
    },
    onError: (err) => message.error(errorMessage(err)),
  });
};

export const useSaveService = () =>
  useAdminMutation(({ id, ...body }) => (id ? api.patch(`/services/${id}`, body) : api.post('/services', body)), ['services', 'queue'], 'Saved');

export const useSaveStaff = () =>
  useAdminMutation(({ id, ...body }) => (id ? api.patch(`/staff/${id}`, body) : api.post('/staff', body)), ['staff', 'services', 'queue'], 'Saved');

export const useSaveOrganization = () => useAdminMutation((body) => api.patch('/organizations/mine', body), ['organization'], 'Organization updated');
