// Qless design tokens – the single source of truth for brand, status and layout values.
// Components read colors through AntD's theme (theme.useToken()) so light and dark
// modes stay consistent; only reach for these constants when AntD has no token for it.

export const brand = {
  primary: '#2F54EB', // Geek blue 6 – actions, links, focus
  primaryDark: '#1D39C4',
  accent: '#13C2C2', // Cyan 6 – live indicators, highlights
  success: '#52C41A',
  warning: '#FAAD14',
  error: '#F5222D',
  info: '#1677FF',
};

export const radius = { sm: 6, md: 10, lg: 14, xl: 20 };

export const layout = {
  siderWidth: 248,
  siderCollapsedWidth: 72,
  headerHeight: 64,
  contentMaxWidth: 1440,
  pagePadding: 24,
};

export const font = {
  family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  mono: "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace",
};

// Token lifecycle → AntD preset color + line icon name (see StatusTag).
export const tokenStatus = {
  WAITING: { color: 'processing', label: 'Waiting', hint: 'In the queue' },
  CALLED: { color: 'warning', label: 'Called', hint: 'Asked to proceed' },
  SERVING: { color: 'purple', label: 'In service', hint: 'Being served now' },
  COMPLETED: { color: 'success', label: 'Completed', hint: 'Visit finished' },
  CANCELLED: { color: 'default', label: 'Cancelled', hint: 'No longer needed' },
  NO_SHOW: { color: 'error', label: 'Missed', hint: 'Did not respond when called' },
  TRANSFERRED: { color: 'cyan', label: 'Transferred', hint: 'Sent to another service' },
};

export const tokenSource = {
  ONLINE: { color: 'geekblue', label: 'Online' },
  WALK_IN: { color: 'gold', label: 'Walk-in' },
  TRANSFER: { color: 'cyan', label: 'Referral' },
};

export const roleMeta = {
  ADMIN: { color: 'magenta', label: 'Administrator' },
  RECEPTIONIST: { color: 'blue', label: 'Front desk' },
  PROVIDER: { color: 'green', label: 'Provider' },
  CUSTOMER: { color: 'default', label: 'Customer' },
};

// Chart palette – ordered for maximum contrast between adjacent series.
export const chartColors = ['#2F54EB', '#13C2C2', '#FAAD14', '#EB2F96', '#52C41A', '#722ED1'];

// Plain-language queue load, derived from the estimated wait to clear the queue.
// Used wherever we tell staff at a glance how a queue is doing.
export const queueLoad = (estimatedWaitMinutes) => {
  if (estimatedWaitMinutes <= 20) return { level: 'calm', label: 'Calm', color: 'success' };
  if (estimatedWaitMinutes <= 60) return { level: 'busy', label: 'Busy', color: 'warning' };
  return { level: 'very-busy', label: 'Very busy', color: 'error' };
};
