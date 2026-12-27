// Demo traffic generator. When SIMULATE=true the API keeps every queue moving:
// walk-ins arrive at the front desk and providers call, serve and complete tokens,
// all through the real queue service so notifications and live updates fire as usual.
import { prisma } from './config/prisma.js';
import { today } from './utils/date.js';
import * as queue from './modules/queue/queue.service.js';
import { walkInNames } from '../prisma/seed-data.js';

const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
const secondsSince = (d) => (Date.now() - d.getTime()) / 1000;

async function arrive(service) {
  const desk = await prisma.user.findFirst({
    where: { organizationId: service.organizationId, role: 'RECEPTIONIST', isActive: true },
  });
  if (!desk) return;
  await queue.issueWalkIn(desk, service.id, { customerName: pick(walkInNames), priority: Math.random() < 0.07 });
}

async function work(provider, service) {
  const current = await prisma.token.findFirst({
    where: { providerId: provider.id, serviceDate: today(), status: { in: queue.IN_SERVICE } },
  });
  if (!current) {
    await queue.callNext(provider, service.id).catch(() => {}); // nobody waiting
  } else if (current.status === 'CALLED' && secondsSince(current.calledAt) > 20) {
    const status = Math.random() < 0.05 ? 'NO_SHOW' : 'SERVING';
    await queue.updateStatus(provider, current.id, { status });
  } else if (current.status === 'SERVING' && secondsSince(current.servedAt) > service.avgServiceMinutes * 4) {
    await queue.updateStatus(provider, current.id, { status: 'COMPLETED' });
  }
}

async function tick() {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    include: {
      providers: {
        // Leave seats alone that a real person signed into recently.
        where: {
          isActive: true,
          role: 'PROVIDER',
          OR: [{ lastLoginAt: null }, { lastLoginAt: { lt: new Date(Date.now() - 2 * 3_600_000) } }],
        },
      },
    },
  });
  if (!services.length) return;
  // Roughly balance arrivals against service capacity so queues move without piling up.
  if (Math.random() < 0.3) await arrive(pick(services));
  for (const service of [pick(services), pick(services)]) {
    if (service.providers.length) await work(pick(service.providers), service);
  }
}

export function startSimulator(intervalMs) {
  console.log(`Simulator on: queues advance every ~${intervalMs / 1000}s`);
  setInterval(() => tick().catch((err) => console.error('Simulator tick failed:', err.message)), intervalMs);
}
