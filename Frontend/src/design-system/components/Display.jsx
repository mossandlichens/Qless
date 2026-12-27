import { Avatar, Badge, Empty, Flex, Typography, theme } from 'antd';
import { brand, chartColors, font } from '../tokens';

// Ticket code in bold Poppins with tabular digits, the most important glyph in the product.
export function TokenCode({ code, size = 'md', color }) {
  const { token } = theme.useToken();
  // Large sizes shrink on narrow screens so codes never overflow at 320px (400% zoom).
  const sizes = { sm: 15, md: 20, lg: 'clamp(28px, 10vw, 40px)', xl: 'clamp(40px, 14vw, 72px)' };
  return (
    <span
      style={{
        fontFamily: font.mono,
        fontWeight: 700,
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
    <Avatar aria-hidden="true" size={size} style={{ background: colorFor(name), fontWeight: 600, flexShrink: 0 }}>
      {initials(name)}
    </Avatar>
  );
  return online === undefined ? avatar : <Badge dot status={online ? 'success' : 'default'} offset={[-4, 28]}>{avatar}</Badge>;
}

export function PersonCell({ name, subtitle, size = 'default' }) {
  return (
    <Flex align="center" gap={10} style={{ minWidth: 0 }}>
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
      style={{ padding: '24px 0' }}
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
  return (
    <Flex align="center" gap={10}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill={brand.primary} />
        <circle cx="15" cy="15" r="7.5" fill="none" stroke="#fff" strokeWidth="2.6" />
        <path d="M19.5 19.5 L24 24" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      {showName && (
        <span style={{ fontWeight: 700, fontSize: size * 0.6, letterSpacing: '-0.01em', color: inverted ? '#fff' : undefined }}>
          Qless
        </span>
      )}
    </Flex>
  );
}
