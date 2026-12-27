import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { api, errorMessage } from '../../lib/api';

// Live data arrives via SSE (which invalidates ['queue']); polling is only a safety net.
const LIVE = { refetchInterval: 30_000 };

export const useOverview = () =>
  useQuery({ queryKey: ['queue', 'overview'], queryFn: () => api.get('/queue/overview').then((r) => r.data.services), ...LIVE });

export const useManage = (serviceId) =>
  useQuery({
    queryKey: ['queue', serviceId, 'manage'],
    queryFn: () => api.get(`/queue/${serviceId}/manage`).then((r) => r.data),
    enabled: !!serviceId,
    ...LIVE,
  });

export const useTodayTokens = (filters) =>
  useQuery({
    queryKey: ['queue', 'tokens', filters],
    queryFn: () => api.get('/queue/tokens', { params: filters }).then((r) => r.data.tokens),
    placeholderData: (prev) => prev,
    ...LIVE,
  });

export const useServices = () =>
  useQuery({ queryKey: ['services'], queryFn: () => api.get('/services').then((r) => r.data.services) });

// Every queue command shares the same feedback: a toast on success or failure
// and a refresh of anything queue-related.
const useQueueCommand = (fn, success) => {
  const qc = useQueryClient();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: (vars) => fn(vars).then((r) => r.data.token),
    onSuccess: (token, vars) => {
      qc.invalidateQueries({ queryKey: ['queue'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      if (success) message.success(typeof success === 'function' ? success(token, vars) : success);
    },
    onError: (err) => message.error(errorMessage(err)),
  });
};

export const useWalkIn = () => useQueueCommand(({ serviceId, ...body }) => api.post(`/queue/${serviceId}/walk-in`, body));
export const useCallNext = () =>
  useQueueCommand((serviceId) => api.post(`/queue/${serviceId}/call-next`), (t) => `Called ${t.displayCode} — ${t.customerName}`);
export const useCallToken = () => useQueueCommand((id) => api.post(`/queue/tokens/${id}/call`), (t) => `Called ${t.displayCode}`);
export const useRecall = () => useQueueCommand((id) => api.post(`/queue/tokens/${id}/recall`), (t) => `Reminder sent for ${t.displayCode}`);
export const useUpdateStatus = () =>
  useQueueCommand(({ id, ...body }) => api.patch(`/queue/tokens/${id}/status`, body), (t) => `${t.displayCode} updated`);
export const useTransfer = () =>
  useQueueCommand(({ id, ...body }) => api.post(`/queue/tokens/${id}/transfer`, body), (t) => `Referred — new token ${t.displayCode}`);
export const useSetPriority = () =>
  useQueueCommand(({ id, priority }) => api.patch(`/queue/tokens/${id}/priority`, { priority }), (t) => (t.priority ? 'Marked as priority' : 'Priority removed'));
export const useSaveNotes = () => useQueueCommand(({ id, notes }) => api.patch(`/queue/tokens/${id}/notes`, { notes }), 'Notes saved');
