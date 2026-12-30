import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { BellIcon, ChevronLeftIcon, ChevronRightIcon, CircleCheckBigIcon, MegaphoneIcon, TriangleAlertIcon } from '../design-system/icons';

// Small product mockups drawn with the app's own shapes (shadcn card, badge, button).
// They sit on the blue panel in both themes, so they use fixed light colours.
// Decorative: the slide text carries the meaning.
const card = 'rounded-xl bg-white text-neutral-950 shadow-lg ring-1 ring-black/10';
const muted = 'text-xs text-neutral-600';
const code = 'font-semibold tabular-nums text-[#2f54eb]'; // the showcase cards are always white

function Chip({ icon, children, className }) {
  return (
    <div className={cn(card, 'absolute flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium', className)}>
      {icon}
      {children}
    </div>
  );
}

function TicketMockup() {
  return (
    <div className="relative w-72">
      <div className={cn(card, 'px-5 py-4 text-center')}>
        <div className={muted}>Luxe &amp; Co. Hair Studio</div>
        <div className="font-medium">Beard Grooming</div>
        <div className={cn(code, 'my-2 text-4xl')}>BG-021</div>
        <div className="flex gap-2">
          {[
            ['Your position', '#3'],
            ['Est. wait', '12 min'],
          ].map(([label, value]) => (
            <div key={label} className="flex-1 rounded-lg bg-neutral-100 py-2">
              <div className={muted}>{label}</div>
              <div className="font-semibold">{value}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-neutral-200">
          <div className="h-full w-2/3 rounded-full bg-[#2f54eb]" />
        </div>
      </div>
      <Chip icon={<BellIcon className="text-[#2f54eb]" />} className="-top-4 -right-7">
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
    <div className="relative w-80">
      <div className="flex gap-2">
        {queues.map(([name, waiting, now, room]) => (
          <div key={name} className={cn(card, 'flex-1 p-3')}>
            <div className="text-xs font-medium">{name}</div>
            <div className="my-1 flex items-baseline gap-1">
              <span className="text-2xl font-semibold">{waiting}</span>
              <span className={muted}>waiting</span>
            </div>
            <div className={muted}>Now serving</div>
            <div className="text-xs">
              <span className={code}>{now}</span> · {room}
            </div>
            <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 py-1 text-xs font-medium">
              <MegaphoneIcon /> Call next
            </div>
          </div>
        ))}
      </div>
      <Chip icon={<CircleCheckBigIcon className="text-green-700" />} className="-right-6 -bottom-5">
        Token GM-022 issued
      </Chip>
    </div>
  );
}

function DashboardMockup() {
  const stats = [
    ['Waiting', 8],
    ['Serving', 3],
    ['Finished', 23],
  ];
  const bars = [40, 70, 55, 90, 62, 35];
  return (
    <div className="relative w-80">
      <div className={cn(card, 'p-4')}>
        <div className="flex gap-2">
          {stats.map(([label, value]) => (
            <div key={label} className="flex-1 rounded-lg px-2.5 py-2 ring-1 ring-black/10">
              <div className={muted}>{label}</div>
              <div className="text-xl font-semibold">{value}</div>
            </div>
          ))}
        </div>
        <div className={cn(muted, 'mt-3 mb-1.5')}>Arrivals today</div>
        <div className="flex h-16 items-end gap-2 border-b border-neutral-200">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t bg-[#2f54eb]" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <Chip icon={<TriangleAlertIcon className="text-amber-600" />} className="-top-4 -right-6">
        Laboratory is very busy
      </Chip>
    </div>
  );
}

const SLIDES = [
  { title: 'Wait from anywhere', text: 'Book a token and watch your place in line update live.', Mockup: TicketMockup },
  { title: 'Walk-ins in seconds', text: 'Issue a token, hand over the ticket and keep every queue moving.', Mockup: QueueMockup },
  { title: 'Every queue at a glance', text: "Spot busy services early and move staff to where they're needed.", Mockup: DashboardMockup },
];

const INTERVAL = 6000;
const navButton =
  'inline-flex items-center justify-center text-white outline-none focus-visible:ring-3 focus-visible:ring-white/60';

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
    >
      <div className="grid">
        {SLIDES.map(({ title, text, Mockup }, i) => {
          const active = i === index;
          return (
            <div
              key={title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              aria-hidden={!active}
              className={cn(
                'col-start-1 row-start-1 transition-all duration-500',
                active ? 'visible opacity-100' : 'invisible translate-y-2 opacity-0',
              )}
            >
              <div aria-hidden="true" className="flex h-64 items-center">
                <Mockup />
              </div>
              <h2 className="mt-7 mb-2.5 text-3xl leading-tight font-semibold text-white">{title}</h2>
              <p className="m-0 max-w-md text-base leading-relaxed text-white/90">{text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-7 flex items-center gap-3">
        <button
          type="button"
          className={cn(navButton, 'size-8 rounded-full bg-white/15 hover:bg-white/30')}
          aria-label="Previous slide"
          onClick={() => go(index - 1)}
        >
          <ChevronLeftIcon />
        </button>
        <div className="flex gap-2">
          {SLIDES.map(({ title }, i) => (
            <button
              key={title}
              type="button"
              className={cn(navButton, 'h-6 min-w-6 rounded-full')}
              aria-label={`Show slide ${i + 1}: ${title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
            >
              <span className={cn('block h-2 rounded-full bg-white transition-all', i === index ? 'w-6' : 'w-2 opacity-55')} />
            </button>
          ))}
        </div>
        <button
          type="button"
          className={cn(navButton, 'size-8 rounded-full bg-white/15 hover:bg-white/30')}
          aria-label="Next slide"
          onClick={() => go(index + 1)}
        >
          <ChevronRightIcon />
        </button>
      </div>
    </section>
  );
}
