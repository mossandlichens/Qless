import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { refreshSession } from '../../lib/api';
import { setLiveStatus } from '../../app/uiSlice';

const TYPE_STYLE = {
  TOKEN_CALLED: 'warning',
  TOKEN_RECALLED: 'warning',
  ALMOST_TURN: 'info',
  TOKEN_COMPLETED: 'success',
  TOKEN_BOOKED: 'success',
  TOKEN_TRANSFERRED: 'info',
  TOKEN_NO_SHOW: 'error',
  TOKEN_CANCELLED: 'info',
  PRIORITY_ARRIVED: 'warning',
  REFERRAL_ARRIVED: 'info',
  TOKEN_MISSED: 'warning',
};
const TITLES = {
  TOKEN_CALLED: "It's your turn",
  TOKEN_RECALLED: 'You are being called',
  ALMOST_TURN: 'Almost your turn',
  TOKEN_COMPLETED: 'Visit complete',
  TOKEN_BOOKED: 'Token booked',
  TOKEN_TRANSFERRED: 'You have been referred',
  TOKEN_NO_SHOW: 'Marked as missed',
  TOKEN_SERVING: 'Now being served',
  TOKEN_CANCELLED: 'Token cancelled',
  PRIORITY_ARRIVED: 'Priority in your queue',
  REFERRAL_ARRIVED: 'New referral',
  TOKEN_MISSED: 'Missed turn',
};

// Parses a text/event-stream body into { event, data } frames.
export async function* readEvents(body) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    let idx;
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const frame = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      let event = 'message';
      let data = '';
      for (const line of frame.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) data += line.slice(5).trim();
      }
      if (data) yield { event, data: JSON.parse(data) };
    }
  }
}

// Subscribes to the server's SSE stream for the signed-in user (and, for staff,
// their organization's queue changes). EventSource can't send an Authorization
// header, so the stream is read with fetch.
export function useLiveUpdates() {
  const accessToken = useSelector((s) => s.auth.accessToken);
  const dispatch = useDispatch();
  const qc = useQueryClient();

  useEffect(() => {
    if (!accessToken) return;
    const controller = new AbortController();
    let retryTimer;

    const connect = async (attempt = 0) => {
      dispatch(setLiveStatus('connecting'));
      try {
        const res = await fetch('/api/notifications/stream', {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: controller.signal,
        });
        // Refreshing updates the store, which re-runs this effect with the new token.
        if (res.status === 401) return void refreshSession().catch(() => {});
        if (!res.ok) throw new Error(`Stream failed: ${res.status}`);

        for await (const { event, data } of readEvents(res.body)) {
          if (event === 'ready') {
            dispatch(setLiveStatus('connected'));
            attempt = 0;
          } else if (event === 'notification') {
            // A toast (Sonner, as in TaskFlow). "It's your turn" stays until dismissed.
            toast[TYPE_STYLE[data.type] ?? 'info'](TITLES[data.type] ?? 'Update', {
              description: data.message,
              duration: data.type === 'TOKEN_CALLED' ? Infinity : 6000,
              closeButton: data.type === 'TOKEN_CALLED',
            });
            qc.invalidateQueries({ queryKey: ['notifications'] });
            qc.invalidateQueries({ queryKey: ['tokens'] });
          } else if (event === 'queue') {
            // Staff dashboards and customer trackers refetch what they show.
            qc.invalidateQueries({ queryKey: ['queue'] });
            qc.invalidateQueries({ queryKey: ['tokens'] });
            qc.invalidateQueries({ queryKey: ['analytics'] });
          }
        }
        throw new Error('Stream closed');
      } catch {
        if (controller.signal.aborted) return;
        dispatch(setLiveStatus('offline'));
        retryTimer = setTimeout(() => connect(attempt + 1), Math.min(1000 * 2 ** attempt, 30_000));
      }
    };

    connect();
    return () => {
      controller.abort();
      clearTimeout(retryTimer);
      dispatch(setLiveStatus('offline'));
    };
  }, [accessToken, dispatch, qc]);
}
