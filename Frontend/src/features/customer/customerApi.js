import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { api, errorMessage } from '../../lib/api';

export const useOrganizations = (filters) =>
  useQuery({
    queryKey: ['organizations', filters],
    queryFn: () => api.get('/organizations', { params: filters }).then((r) => r.data.organizations),
    placeholderData: (prev) => prev,
    refetchInterval: 20_000,
  });

export const useMyTokens = () => useQuery({ queryKey: ['tokens', 'mine'], queryFn: () => api.get('/tokens/me').then((r) => r.data.tokens) });

export const useToken = (id) =>
  useQuery({ queryKey: ['tokens', id], queryFn: () => api.get(`/tokens/${id}`).then((r) => r.data.token), refetchInterval: 20_000 });

export const usePublicBoard = (organizationId) =>
  useQuery({
    queryKey: ['queue', 'public', organizationId],
    queryFn: () => api.get(`/public/display/${organizationId}`).then((r) => r.data),
    enabled: !!organizationId,
    refetchInterval: 20_000,
  });

const useTokenMutation = (fn, success) => {
  const qc = useQueryClient();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (v) => fn(v).then((r) => r.data.token),
    onSuccess: (token) => {
      qc.invalidateQueries({ queryKey: ['tokens'] });
      qc.invalidateQueries({ queryKey: ['organizations'] });
      message.success(success(token));
    },
    onError: (err) => message.error(errorMessage(err)),
  });
};

export const useBookToken = () => useTokenMutation((serviceId) => api.post('/tokens', { serviceId }), (t) => `Token ${t.displayCode} booked`);
export const useCancelToken = () => useTokenMutation((id) => api.patch(`/tokens/${id}/cancel`), (t) => `${t.displayCode} cancelled`);
