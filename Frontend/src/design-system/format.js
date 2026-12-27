import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const formatMinutes = (m) => {
  if (m == null) return '—';
  const mins = Math.round(m);
  if (mins < 1) return '< 1 min';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  return `${h} h ${mins % 60 ? `${mins % 60} min` : ''}`.trim();
};

export const timeAgo = (iso) => (iso ? dayjs(iso).fromNow() : '—');

export const formatTime = (iso) => (iso ? dayjs(iso).format('h:mm A') : '—');
