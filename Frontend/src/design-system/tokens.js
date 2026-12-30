// Qless product tokens. Colours, sizes, corners and type come from the shared TaskFlow
// design system (CSS variables in index.css, Tailwind classes in components). Only the
// values TaskFlow has no token for live here.

export const brand = {
  primary: '#2F54EB', // the one Qless colour: --primary in light
  primaryDark: '#1D39C4', // logo gradient end
  primaryText: '#85A5FF', // --primary in dark
  warning: '#AD6800', // waiting-room display: "now calling" highlight
};

export const layout = {
  navWidth: 224, // the side navigation on desktop
  contentMaxWidth: 1280,
};

// Token lifecycle → badge variant (shadcn Badge) + line icon (see StatusTag).
// Only "Called" uses the primary colour and only "Missed" the destructive one, so the
// screens stay grey like TaskFlow and colour means "look here".
export const tokenStatus = {
  WAITING: { variant: 'secondary', label: 'Waiting', hint: 'In the queue' },
  CALLED: { variant: 'default', label: 'Called', hint: 'Asked to proceed' },
  SERVING: { variant: 'outline', label: 'In service', hint: 'Being served now' },
  COMPLETED: { variant: 'secondary', label: 'Completed', hint: 'Visit finished' },
  CANCELLED: { variant: 'outline', label: 'Cancelled', hint: 'No longer needed' },
  NO_SHOW: { variant: 'destructive', label: 'Missed', hint: 'Did not respond when called' },
  TRANSFERRED: { variant: 'outline', label: 'Transferred', hint: 'Sent to another service' },
};

export const tokenSource = {
  ONLINE: { label: 'Online' },
  WALK_IN: { label: 'Walk-in' },
  TRANSFER: { label: 'Referral' },
};

export const roleMeta = {
  ADMIN: { label: 'Administrator' },
  RECEPTIONIST: { label: 'Front desk' },
  PROVIDER: { label: 'Provider' },
  CUSTOMER: { label: 'Customer' },
};

// Avatar grounds: each ≥4.5:1 behind white initials.
export const avatarColors = ['#2F54EB', '#006D75', '#874D00', '#C41D7F', '#237804', '#722ED1'];

// Plain-language queue load, derived from the estimated wait to clear the queue.
export const queueLoad = (estimatedWaitMinutes) => {
  if (estimatedWaitMinutes <= 20) return { level: 'calm', label: 'Calm', variant: 'secondary' };
  if (estimatedWaitMinutes <= 60) return { level: 'busy', label: 'Busy', variant: 'outline' };
  return { level: 'very-busy', label: 'Very busy', variant: 'destructive' };
};
