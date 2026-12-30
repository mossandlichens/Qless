import { useId } from 'react';
import { Avatar, Badge, Empty, Flex, Typography, theme } from 'antd';
import { brand, chartColors, font } from '../tokens';

// Ticket code in semibold Geist with tabular digits, the most important glyph in the product.
export function TokenCode({ code, size = 'md', color }) {
  const { token } = theme.useToken();
  // Large sizes shrink on narrow screens so codes never overflow at 320px (400% zoom).
  const sizes = { sm: 15, md: 20, lg: 'clamp(28px, 10vw, 40px)', xl: 'clamp(40px, 14vw, 72px)' };
  return (
    <span
      style={{
        fontFamily: font.mono,
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums',
        fontSize: sizes[size],
        letterSpacing: size === 'xl' ? '0.04em' : '0.02em',
        color: color ?? token.colorPrimaryText,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      {code}
    </span>
  );
}

// Pulsing indicator that tells the user data is streaming live.
export function LiveBadge({ text = 'Live' }) {
  return (
    <Flex align="center" gap={8} className="qless-live">
      <span className="qless-live-dot" />
      <Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
        {text}
      </Typography.Text>
    </Flex>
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

const colorFor = (name = '') => chartColors[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % chartColors.length];

export function UserAvatar({ name, size = 'default', online }) {
  const avatar = (
    // Decorative: the person's name is always shown next to the avatar.
    <Avatar aria-hidden="true" size={size} style={{ background: colorFor(name), fontWeight: 500, flexShrink: 0 }}>
      {initials(name)}
    </Avatar>
  );
  return online === undefined ? avatar : <Badge dot status={online ? 'success' : 'default'} offset={[-4, 28]}>{avatar}</Badge>;
}

export function PersonCell({ name, subtitle, size = 'default' }) {
  return (
    <Flex align="center" gap={8} style={{ minWidth: 0 }}>
      <UserAvatar name={name} size={size} />
      <div style={{ minWidth: 0 }}>
        <Typography.Text strong ellipsis style={{ display: 'block' }}>
          {name}
        </Typography.Text>
        {subtitle && (
          <Typography.Text type="secondary" ellipsis style={{ fontSize: 12, display: 'block' }}>
            {subtitle}
          </Typography.Text>
        )}
      </div>
    </Flex>
  );
}

export function EmptyState({ title, description, action, image = Empty.PRESENTED_IMAGE_SIMPLE }) {
  return (
    <Empty
      image={image}
      className="qless-empty"
      style={{ margin: 0 }}
      description={
        <Flex vertical gap={2}>
          <Typography.Text strong>{title}</Typography.Text>
          {description && <Typography.Text type="secondary">{description}</Typography.Text>}
        </Flex>
      }
    >
      {action}
    </Empty>
  );
}

export function BrandMark({ size = 32, showName = true, inverted = false }) {
  // Unique gradient id so several marks on one page don't clash.
  const gradientId = `qless-bg-${useId().replace(/[^\w-]/g, "")}`;
  // On blue grounds (inverted) the tile turns white and the Q blue.
  const ink = inverted ? brand.primary : '#fff';
  return (
    <Flex align="center" gap={8}>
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
      {showName && (
        <span style={{ fontWeight: 600, fontSize: Math.round(size * 0.56), letterSpacing: '-0.025em', color: inverted ? '#fff' : undefined }}>
          Qless
        </span>
      )}
    </Flex>
  );
}
