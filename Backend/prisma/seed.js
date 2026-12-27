import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { organizations, customers, walkInNames, emailFor, DEMO_PASSWORD } from './seed-data.js';

const prisma = new PrismaClient();

// Deterministic PRNG so every seed produces the same demo.
let state = 20261227;
const rand = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (xs) => xs[Math.floor(rand() * xs.length)];
const between = (a, b) => a + rand() * (b - a);
const phone = () => `+1 (555) ${Math.floor(between(200, 900))}-${Math.floor(between(1000, 10000))}`;

const MIN = 60_000;
const DAY = 86_400_000;
const utcDay = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
const code = (prefix, n) => `${prefix}-${String(n).padStart(3, '0')}`;

// Simulates a working session for one service: arrivals between `open` and `close`,
// served first-come-first-served by the service's providers.
// Tokens still unfinished at `close` stay WAITING / CALLED / SERVING.
function simulateSession({ service, providers, open, close, people, serviceDate, overload = 1.2 }) {
  const capacityPerMin = Math.max(providers.length, 1) / service.avgServiceMinutes;
  const count = Math.min(Math.round(((close - open) / MIN) * capacityPerMin * overload), 48);
  const arrivals = Array.from({ length: count }, () => open + rand() * (close - open)).sort((a, b) => a - b);
  const desks = (providers.length ? providers : [null]).map((p) => ({ provider: p, freeAt: open }));

  return arrivals.map((createdAt, i) => {
    const person = pick(people);
    const token = {
      number: i + 1,
      displayCode: code(service.prefix, i + 1),
      serviceDate,
      serviceId: service.id,
      source: person.userId ? 'ONLINE' : 'WALK_IN',
      priority: rand() < 0.08 ? 1 : 0,
      userId: person.userId ?? null,
      customerName: person.name,
      customerPhone: person.phone,
      createdAt: new Date(createdAt),
      status: 'WAITING',
    };

    if (rand() < 0.04) return { ...token, status: 'CANCELLED', updatedAt: new Date(createdAt + between(2, 20) * MIN) };

    const desk = desks.reduce((a, b) => (a.freeAt <= b.freeAt ? a : b));
    const calledAt = Math.max(createdAt, desk.freeAt) + between(0.5, 2) * MIN;
    if (calledAt > close) return token;

    token.calledAt = new Date(calledAt);
    token.providerId = desk.provider?.id ?? null;
    if (rand() < 0.05) {
      desk.freeAt = calledAt + 3 * MIN;
      return desk.freeAt > close ? { ...token, status: 'CALLED' } : { ...token, status: 'NO_SHOW', updatedAt: new Date(desk.freeAt) };
    }
    const servedAt = calledAt + between(0.5, 1.5) * MIN;
    const completedAt = servedAt + service.avgServiceMinutes * between(0.6, 1.4) * MIN;
    desk.freeAt = completedAt;
    if (servedAt > close) return { ...token, status: 'CALLED' };
    token.servedAt = new Date(servedAt);
    if (completedAt > close) return { ...token, status: 'SERVING' };
    return { ...token, status: 'COMPLETED', completedAt: new Date(completedAt), updatedAt: new Date(completedAt) };
  });
}

async function main() {
  // The demo seed wipes every table. Never let it run against production by accident.
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
    console.error('Refusing to seed: NODE_ENV=production. Set ALLOW_DEMO_SEED=true to load demo data (this ERASES all data).');
    process.exit(1);
  }
  await prisma.notification.deleteMany();
  await prisma.token.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.service.deleteMany();
  await prisma.organization.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const customerUsers = [];
  for (const name of customers) {
    customerUsers.push(await prisma.user.create({ data: { name, email: emailFor(name), phone: phone(), passwordHash } }));
  }
  const people = [
    ...customerUsers.slice(1).map((u) => ({ userId: u.id, name: u.name, phone: u.phone })),
    ...walkInNames.map((name) => ({ name, phone: rand() < 0.8 ? phone() : null })),
  ];

  const now = Date.now();
  const todayDate = utcDay(new Date(now));
  // "Today" opened up to 4 hours ago, but never before the current (UTC) day began.
  const open = Math.max(now - 4 * 60 * MIN, todayDate.getTime() + MIN);
  let demoToken = null;

  for (const { key, services, staff, ...org } of organizations) {
    const created = await prisma.organization.create({ data: org });
    const serviceByKey = {};
    for (const { key: sKey, ...s } of services) {
      serviceByKey[sKey] = await prisma.service.create({ data: { ...s, organizationId: created.id } });
    }
    const providersBy = {};
    for (const { service, ...member } of staff) {
      const user = await prisma.user.create({
        data: { ...member, phone: phone(), passwordHash, organizationId: created.id, serviceId: service ? serviceByKey[service].id : null },
      });
      if (service) (providersBy[service] ??= []).push(user);
    }

    for (const [sKey, service] of Object.entries(serviceByKey)) {
      const providers = providersBy[sKey] ?? [];

      // Six days of history: a full 8-hour day, everything finished.
      const history = [];
      for (let d = 6; d >= 1; d--) {
        const serviceDate = new Date(todayDate.getTime() - d * DAY);
        const dayOpen = serviceDate.getTime() + 8 * 60 * MIN;
        const tokens = simulateSession({
          service, providers, people, serviceDate, open: dayOpen, close: dayOpen + 8 * 60 * MIN, overload: between(0.7, 1.0),
        });
        history.push(...tokens.filter((t) => !['WAITING', 'CALLED', 'SERVING'].includes(t.status)));
      }
      await prisma.token.createMany({ data: history });

      // Today: still running, so the last arrivals are waiting or being served right now.
      const todayTokens = simulateSession({ service, providers, people, serviceDate: todayDate, open, close: now, overload: 1.25 });
      // Only one active token per registered customer per service.
      const seen = new Set();
      for (const t of todayTokens) {
        if (!t.userId || !['WAITING', 'CALLED', 'SERVING'].includes(t.status)) continue;
        if (seen.has(t.userId)) Object.assign(t, { userId: null, source: 'WALK_IN' });
        else seen.add(t.userId);
      }
      // Give the demo customer a waiting ticket a few places back in General Medicine.
      if (key === 'stmarys' && sKey === 'gm') {
        const waiting = todayTokens.filter((t) => t.status === 'WAITING' && t.priority === 0);
        const target = waiting[Math.min(3, waiting.length - 1)];
        if (target) {
          Object.assign(target, { userId: customerUsers[0].id, customerName: customerUsers[0].name, customerPhone: customerUsers[0].phone, source: 'ONLINE' });
          demoToken = target;
        }
      }
      await prisma.token.createMany({ data: todayTokens });
    }
  }

  if (demoToken) {
    const token = await prisma.token.findFirst({ where: { displayCode: demoToken.displayCode, serviceDate: todayDate, userId: customerUsers[0].id } });
    await prisma.notification.create({
      data: { userId: customerUsers[0].id, tokenId: token.id, type: 'TOKEN_BOOKED', message: `${token.displayCode} booked for General Medicine.`, createdAt: token.createdAt },
    });
  }

  const [orgs, users, tokens] = await Promise.all([prisma.organization.count(), prisma.user.count(), prisma.token.count()]);
  console.log(`Seeded ${orgs} organizations, ${users} users, ${tokens} tokens. Password for every account: ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
