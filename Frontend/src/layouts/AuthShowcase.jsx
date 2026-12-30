import { useEffect, useState } from 'react';
import { Flex } from 'antd';
import { BellIcon, ChevronLeftIcon, ChevronRightIcon, CircleCheckBigIcon, MegaphoneIcon, TriangleAlertIcon } from '../design-system/icons';
import { brand } from '../design-system';

// Small product mockups drawn with the app's own shapes. Decorative: the slide text carries the meaning.
const card = {
  background: '#fff',
  color: '#141A26',
  borderRadius: 14,
  boxShadow: '0 18px 40px rgba(10, 20, 70, 0.28)',
};
const muted = { color: '#5B6472', fontSize: 12 };
const code = {
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  color: brand.primary,
};

function Chip({ icon, children, style }) {
  return (
    <Flex
      align="center"
      gap={6}
      style={{
        ...card,
        position: 'absolute',
        padding: '8px 12px',
        fontSize: 12,
        fontWeight: 500,
        borderRadius: 999,
        ...style,
      }}
    >
      {icon}
      {children}
    </Flex>
  );
}

function TicketMockup() {
  return (
    <div style={{ position: 'relative', width: 300 }}>
      <div style={{ ...card, padding: '18px 20px', textAlign: 'center' }}>
        <div style={muted}>Luxe &amp; Co. Hair Studio</div>
        <div style={{ fontWeight: 500, fontSize: 14 }}>Beard Grooming</div>
        <div
          style={{
            ...code,
            fontSize: 40,
            lineHeight: 1.2,
            margin: '6px 0 12px',
          }}
        >
          BG-021
        </div>
        <Flex gap={8}>
          {[
            ['Your position', '#3'],
            ['Est. wait', '12 min'],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                flex: 1,
                background: '#F4F6FB',
                borderRadius: 10,
                padding: '8px 0',
              }}
            >
              <div style={muted}>{label}</div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{value}</div>
            </div>
          ))}
        </Flex>
        <div
          style={{
            height: 6,
            background: '#EAEDF3',
            borderRadius: 3,
            marginTop: 14,
          }}
        >
          <div
            style={{
              width: '66%',
              height: '100%',
              background: brand.primary,
              borderRadius: 3,
            }}
          />
        </div>
      </div>
      <Chip icon={<BellIcon style={{ color: brand.primary }} />} style={{ top: -16, right: -28 }}>
        You're almost up
      </Chip>
    </div>
  );
}

function QueueMockup() {
  const queues = [
    ['General Medicine', 5, 'GM-014', 'Room 101'],
    ['Laboratory', 2, 'LB-031', 'Lab 1'],
  ];
  return (
    <div style={{ position: 'relative', width: 340 }}>
      <Flex gap={8}>
        {queues.map(([name, waiting, now, room]) => (
          <div key={name} style={{ ...card, flex: 1, padding: '14px 14px 12px' }}>
            <div style={{ fontWeight: 500, fontSize: 12, color: brand.primary }}>{name}</div>
            <Flex align="baseline" gap={4} style={{ margin: '4px 0 8px' }}>
              <span style={{ fontSize: 26, fontWeight: 600 }}>{waiting}</span>
              <span style={muted}>waiting</span>
            </Flex>
            <div style={muted}>Now serving</div>
            <div style={{ fontSize: 12 }}>
              <span style={code}>{now}</span> · {room}
            </div>
            <Flex
              align="center"
              justify="center"
              gap={6}
              style={{
                marginTop: 10,
                border: '1px solid #8C8C8C',
                borderRadius: 8,
                padding: '5px 0',
                fontSize: 12,
              }}
            >
              <MegaphoneIcon /> Call next
            </Flex>
          </div>
        ))}
      </Flex>
      <Chip icon={<CircleCheckBigIcon style={{ color: '#389E0D' }} />} style={{ bottom: -18, right: -24 }}>
        Token GM-022 issued
      </Chip>
    </div>
  );
}

function DashboardMockup() {
  const stats = [
    ['Waiting', 8, '#0958D9', '#E6F4FF'],
    ['Serving', 3, '#AD6800', '#FFF7E6'],
    ['Finished', 23, '#389E0D', '#F6FFED'],
  ];
  const bars = [40, 70, 55, 90, 62, 35];
  return (
    <div style={{ position: 'relative', width: 330 }}>
      <div style={{ ...card, padding: 16 }}>
        <Flex gap={8}>
          {stats.map(([label, value, color, bg]) => (
            <div
              key={label}
              style={{
                flex: 1,
                border: '1px solid #EAEDF3',
                borderRadius: 10,
                padding: '8px 10px',
              }}
            >
              <Flex justify="space-between" align="center">
                <span style={muted}>{label}</span>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 4,
                    background: bg,
                    boxShadow: `inset 0 0 0 2px ${color}`,
                  }}
                />
              </Flex>
              <div style={{ fontWeight: 600, fontSize: 20 }}>{value}</div>
            </div>
          ))}
        </Flex>
        <div style={{ ...muted, margin: '12px 0 6px' }}>Arrivals today</div>
        <Flex align="flex-end" gap={8} style={{ height: 70, borderBottom: '1px solid #EAEDF3' }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${h}%`,
                background: brand.primary,
                borderRadius: '4px 4px 0 0',
              }}
            />
          ))}
        </Flex>
      </div>
      <Chip icon={<TriangleAlertIcon style={{ color: '#D48806' }} />} style={{ top: -16, right: -24 }}>
        Laboratory is very busy
      </Chip>
    </div>
  );
}

const SLIDES = [
  {
    title: 'Wait from anywhere',
    text: 'Book a token and watch your place in line update live.',
    Mockup: TicketMockup,
  },
  {
    title: 'Walk-ins in seconds',
    text: 'Issue a token, hand over the ticket and keep every queue moving.',
    Mockup: QueueMockup,
  },
  {
    title: 'Every queue at a glance',
    text: "Spot busy services early and move staff to where they're needed.",
    Mockup: DashboardMockup,
  },
];

const INTERVAL = 6000;

// Three-slide product showcase for the sign-in panel. Auto-advances, but pauses on hover or
// focus, stops for good once someone uses Previous/Next or a dot (WCAG 2.2.2), and stays
// still for people who prefer reduced motion.
export default function AuthShowcase() {
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (stopped || hovering) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL);
    return () => clearInterval(id);
  }, [stopped, hovering]);

  // Manual navigation takes over from the timer.
  const go = (i) => {
    setStopped(true);
    setIndex((i + SLIDES.length) % SLIDES.length);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="What Qless does"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
      className="qless-showcase"
    >
      <div style={{ display: 'grid' }}>
        {SLIDES.map(({ title, text, Mockup }, i) => {
          const active = i === index;
          return (
            <div
              key={title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              aria-hidden={!active}
              style={{
                gridArea: '1 / 1',
                opacity: active ? 1 : 0,
                visibility: active ? 'visible' : 'hidden',
                transform: active ? 'none' : 'translateY(8px)',
                transition: 'opacity 0.5s ease, transform 0.5s ease, visibility 0.5s',
              }}
            >
              <div aria-hidden="true" style={{ height: 250, display: 'flex', alignItems: 'center' }}>
                <div style={{ width: '100%' }}>
                  <Mockup />
                </div>
              </div>
              <h2
                style={{
                  color: '#fff',
                  fontSize: 30,
                  fontWeight: 600,
                  lineHeight: 1.2,
                  margin: '28px 0 10px',
                }}
              >
                {title}
              </h2>
              <p
                style={{
                  color: 'rgba(255,255,255,0.92)',
                  fontSize: 16,
                  lineHeight: 1.6,
                  margin: 0,
                  maxWidth: 420,
                }}
              >
                {text}
              </p>
            </div>
          );
        })}
      </div>

      <Flex align="center" gap={12} style={{ marginTop: 28 }}>
        <button type="button" className="qless-showcase-arrow" aria-label="Previous slide" onClick={() => go(index - 1)}>
          <ChevronLeftIcon />
        </button>
        <Flex gap={8}>
          {SLIDES.map(({ title }, i) => (
            <button
              key={title}
              type="button"
              className="qless-showcase-dot"
              aria-label={`Show slide ${i + 1}: ${title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
            >
              <span style={{ width: i === index ? 24 : 8, opacity: i === index ? 1 : 0.55 }} />
            </button>
          ))}
        </Flex>
        <button type="button" className="qless-showcase-arrow" aria-label="Next slide" onClick={() => go(index + 1)}>
          <ChevronRightIcon />
        </button>
      </Flex>
    </section>
  );
}
