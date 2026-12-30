// Qless design tokens – the single source of truth for brand, status and layout values.
// Components read colors through AntD's theme (theme.useToken()) so light and dark
// modes stay consistent; only reach for these constants when AntD has no token for it.
//
// Accessibility (WCAG 2.2 AA): every text color here meets 4.5:1 on its intended
// ground in its theme, and every chart / control color meets 3:1.

export const brand = {
  primary: '#2F54EB', // Geek blue 6 – actions, focus. 5.9:1 on white, white text 5.9:1
  primaryDark: '#1D39C4',
  primaryTextDark: '#85A5FF', // primary as TEXT on dark grounds (7.3:1); buttons keep primary
  accent: '#006D75', // Cyan 8 – live highlights, second chart series (6.1:1)
  success: '#237804', // Green 8 (5.6:1)
  warning: '#AD6800', // Gold 8 – icons and borders (4.4:1, ≥3:1 for graphics)
  error: '#CF1322', // Red 7 (5.6:1)
  info: '#0958D9', // Blue 7 (6.6:1)
};

// Text versions of the semantic colors, per theme.
export const semanticText = {
  light: { success: '#237804', warning: '#874D00', error: '#A8071A', info: '#0958D9', primary: brand.primary },
  dark: { success: '#95DE64', warning: '#FFC53D', error: '#FF7875', info: '#69B1FF', primary: brand.primaryTextDark },
};

export const focusRing = { light: '#2F54EB', dark: '#85A5FF' };

// Corners, from the shared system (shadcn): md for menu items and tooltips, lg for buttons
// and fields, xl for cards and dialogs, pill for tags and badges.
export const radius = { sm: 6, md: 8, lg: 10, xl: 14, pill: 26 };

// Spacing: everything sits on a 4px step. 2 between controls, 3 inside and between cards,
// 4 around the page and between columns.
export const space = (step) => step * 4;

// Shadows only for things that float; surfaces are separated by a hairline border.
export const shadow = {
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
};

export const layout = {
  siderWidth: 248,
  siderCollapsedWidth: 72,
  headerHeight: 64,
  contentMaxWidth: 1440,
  pagePadding: 24, // 16 on phones
};

export const font = {
  family: "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  // Ticket codes use the UI face too, with tabular digits so codes line up.
  mono: "'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
};

// Tag tones: text / ground / border per theme. Text meets 4.5:1 on its ground.
// AntD's preset tag colors (e.g. "success", "gold", "cyan") fall below 4.5:1, so tags use these.
export const tones = {
  blue: { light: ['#0958D9', '#E6F4FF', '#91CAFF'], dark: ['#69B1FF', '#111D2C', '#15325B'] },
  geekblue: { light: ['#1D39C4', '#F0F5FF', '#ADC6FF'], dark: ['#85A5FF', '#131629', '#1C2755'] },
  gold: { light: ['#874D00', '#FFFBE6', '#FFE58F'], dark: ['#FFC53D', '#2B2111', '#594214'] },
  purple: { light: ['#531DAB', '#F9F0FF', '#D3ADF7'], dark: ['#B37FEB', '#1A1325', '#3E2069'] },
  green: { light: ['#237804', '#F6FFED', '#B7EB8F'], dark: ['#95DE64', '#162312', '#274916'] },
  red: { light: ['#A8071A', '#FFF1F0', '#FFA39E'], dark: ['#FF7875', '#2A1215', '#58181C'] },
  cyan: { light: ['#006D75', '#E6FFFB', '#87E8DE'], dark: ['#5CDBD3', '#112123', '#144848'] },
  magenta: { light: ['#9E1068', '#FFF0F6', '#FFADD2'], dark: ['#FF85C0', '#291321', '#551C3B'] },
  neutral: { light: ['#434343', '#F5F5F5', '#D9D9D9'], dark: ['#D9D9D9', '#1F2737', '#303A4D'] },
};

// Token lifecycle → tag tone + line icon (see StatusTag).
export const tokenStatus = {
  WAITING: { tone: 'blue', label: 'Waiting', hint: 'In the queue' },
  CALLED: { tone: 'gold', label: 'Called', hint: 'Asked to proceed' },
  SERVING: { tone: 'purple', label: 'In service', hint: 'Being served now' },
  COMPLETED: { tone: 'green', label: 'Completed', hint: 'Visit finished' },
  CANCELLED: { tone: 'neutral', label: 'Cancelled', hint: 'No longer needed' },
  NO_SHOW: { tone: 'red', label: 'Missed', hint: 'Did not respond when called' },
  TRANSFERRED: { tone: 'cyan', label: 'Transferred', hint: 'Sent to another service' },
};

export const tokenSource = {
  ONLINE: { tone: 'geekblue', label: 'Online' },
  WALK_IN: { tone: 'gold', label: 'Walk-in' },
  TRANSFER: { tone: 'cyan', label: 'Referral' },
};

export const roleMeta = {
  ADMIN: { tone: 'magenta', label: 'Administrator' },
  RECEPTIONIST: { tone: 'blue', label: 'Front desk' },
  PROVIDER: { tone: 'green', label: 'Provider' },
  CUSTOMER: { tone: 'neutral', label: 'Customer' },
};

// Chart palette – each ≥4.5:1 on white (so also usable behind white avatar initials).
export const chartColors = ['#2F54EB', '#006D75', '#874D00', '#C41D7F', '#237804', '#722ED1'];
// Dark theme: each ≥3:1 on the dark card ground.
export const chartColorsDark = ['#5B7BFF', '#36CFC9', '#FFC53D', '#FF85C0', '#73D13D', '#B37FEB'];

// Plain-language queue load, derived from the estimated wait to clear the queue.
// Used wherever we tell staff at a glance how a queue is doing.
export const queueLoad = (estimatedWaitMinutes) => {
  if (estimatedWaitMinutes <= 20) return { level: 'calm', label: 'Calm', tone: 'green' };
  if (estimatedWaitMinutes <= 60) return { level: 'busy', label: 'Busy', tone: 'gold' };
  return { level: 'very-busy', label: 'Very busy', tone: 'red' };
};
