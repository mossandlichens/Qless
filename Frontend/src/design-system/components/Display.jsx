import { useId } from 'react';
import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { avatarColors, brand } from '../tokens';

// Ticket code: semibold Geist with tabular digits, the most important glyph in the product.
// It takes the primary colour unless `muted`. Large sizes shrink on narrow screens (320px).
const CODE_SIZES = { sm: 'text-sm', md: 'text-lg', lg: 'text-[clamp(28px,10vw,40px)]', xl: 'text-[clamp(40px,14vw,72px)] tracking-wider' };
export function TokenCode({ code, size = 'md', muted, className }) {
  return (
    <span className={cn('leading-none font-semibold whitespace-nowrap tabular-nums', CODE_SIZES[size], muted ? 'text-foreground' : 'text-primary', className)}>
      {code}
    </span>
  );
}

// Pulsing dot that tells people data is streaming live.
export function LiveBadge({ text = 'Live', offline }) {
  return (
    <span className={cn('qless-live inline-flex items-center gap-2 text-xs font-medium text-muted-foreground', offline && 'is-offline')}>
      <span className="qless-live-dot" />
      {text}
    </span>
  );
}

const initials = (name = '') =>
  name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const colorFor = (name = '') => avatarColors[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % avatarColors.length];

// Initials on a stable colour. Decorative: the person's name is always shown next to it.
export function UserAvatar({ name, size = 'default', online }) {
  return (
    <Avatar size={size} aria-hidden="true">
      <AvatarFallback className="font-medium text-white" style={{ background: colorFor(name) }}>
        {initials(name)}
      </AvatarFallback>
      {online !== undefined && <AvatarBadge className={online ? 'bg-green-600' : 'bg-muted-foreground'} />}
    </Avatar>
  );
}

export function PersonCell({ name, subtitle, size = 'default' }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <UserAvatar name={name} size={size} />
      <div className="min-w-0">
        <div className="truncate font-medium">{name}</div>
        {subtitle && <div className="truncate text-xs text-muted-foreground">{subtitle}</div>}
      </div>
    </div>
  );
}

// Empty data, TaskFlow style: a dashed box that says what will appear and what to do.
export function EmptyState({ title, description, action, className }) {
  return (
    <Empty className={cn('border border-dashed p-6', className)}>
      <EmptyHeader>
        <EmptyTitle className="text-sm">{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

export function Loading({ className }) {
  return (
    <div className={cn('flex min-h-[40vh] items-center justify-center text-muted-foreground', className)}>
      <Spinner className="size-6" />
    </div>
  );
}

export function BrandMark({ size = 28, showName = true, inverted = false }) {
  // Unique gradient id so several marks on one page don't clash.
  const gradientId = `qless-bg-${useId().replace(/[^\w-]/g, '')}`;
  // On blue grounds (inverted) the tile turns white and the Q blue.
  const ink = inverted ? brand.primary : '#fff';
  return (
    <span className="inline-flex items-center gap-2">
      {/* The Q's tail is a line of people leaving the queue. Same artwork as docs/brand/qless-mark.svg. */}
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3D63F5" />
            <stop offset="1" stopColor={brand.primaryDark} />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill={inverted ? '#fff' : `url(#${gradientId})`} />
        <path d="M15.31 20.26 A7 7 0 1 1 20.26 15.31" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <circle cx="19.7" cy="19.7" r="2.2" fill={ink} />
        <circle cx="23.4" cy="23.4" r="1.7" fill={ink} fillOpacity="0.8" />
        <circle cx="26.3" cy="26.3" r="1.2" fill={ink} fillOpacity="0.55" />
      </svg>
      {/* The app name, as TaskFlow writes it: 18px, semibold, tight tracking. */}
      {showName && <span className={cn('text-lg font-semibold tracking-tight', inverted && 'text-white')}>Qless</span>}
    </span>
  );
}
