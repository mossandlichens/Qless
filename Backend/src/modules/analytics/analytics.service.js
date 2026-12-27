import { prisma } from '../../config/prisma.js';
import { today } from '../../utils/date.js';

const DAY = 86_400_000;
const minutes = (a, b) => (b - a) / 60_000;
const average = (xs) => (xs.length ? Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10 : 0);
const hourStart = (d) => {
  const h = new Date(d);
  h.setMinutes(0, 0, 0);
  return h.getTime();
};

const waitTimes = (tokens) => tokens.filter((t) => t.calledAt).map((t) => minutes(t.createdAt, t.calledAt));
const serviceTimes = (tokens) =>
  tokens.filter((t) => t.status === 'COMPLETED' && t.servedAt && t.completedAt).map((t) => minutes(t.servedAt, t.completedAt));

export const overview = async (organizationId) => {
  const serviceDate = today();
  const [services, tokens, providers, history] = await Promise.all([
    prisma.service.findMany({ where: { organizationId }, select: { id: true, name: true, prefix: true, isActive: true } }),
    prisma.token.findMany({
      where: { serviceDate, service: { organizationId } },
      select: {
        status: true, source: true, priority: true, serviceId: true, providerId: true,
        createdAt: true, calledAt: true, servedAt: true, completedAt: true,
      },
    }),
    prisma.user.findMany({
      where: { organizationId, role: 'PROVIDER', isActive: true },
      select: { id: true, name: true, title: true, room: true, service: { select: { name: true } } },
    }),
    prisma.token.groupBy({
      by: ['serviceDate', 'status'],
      where: { service: { organizationId }, serviceDate: { gte: new Date(serviceDate.getTime() - 6 * DAY) } },
      _count: { _all: true },
    }),
  ]);

  const count = (status) => tokens.filter((t) => t.status === status).length;
  const kpis = {
    issued: tokens.length,
    waiting: count('WAITING'),
    inService: count('CALLED') + count('SERVING'),
    completed: count('COMPLETED'),
    noShow: count('NO_SHOW'),
    cancelled: count('CANCELLED'),
    transferred: count('TRANSFERRED'),
    walkIns: tokens.filter((t) => t.source === 'WALK_IN').length,
    online: tokens.filter((t) => t.source === 'ONLINE').length,
    avgWaitMinutes: average(waitTimes(tokens)),
    avgServiceMinutes: average(serviceTimes(tokens)),
  };

  // Hourly flow for today: tokens issued vs completed per hour.
  const now = Date.now();
  const first = tokens.length ? Math.min(...tokens.map((t) => t.createdAt.getTime())) : now;
  const hourly = [];
  for (let h = hourStart(first); h <= now; h += 3_600_000) {
    hourly.push({
      hour: new Date(h).toISOString(),
      issued: tokens.filter((t) => hourStart(t.createdAt) === h).length,
      completed: tokens.filter((t) => t.completedAt && t.status === 'COMPLETED' && hourStart(t.completedAt) === h).length,
    });
  }

  // Seven-day trend.
  const trend = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(serviceDate.getTime() - (6 - i) * DAY);
    const rows = history.filter((r) => r.serviceDate.getTime() === date.getTime());
    const total = (status) => rows.filter((r) => !status || r.status === status).reduce((s, r) => s + r._count._all, 0);
    return { date: date.toISOString().slice(0, 10), issued: total(), completed: total('COMPLETED'), noShow: total('NO_SHOW') };
  });

  const byService = services
    .filter((s) => s.isActive)
    .map((s) => {
      const st = tokens.filter((t) => t.serviceId === s.id);
      return {
        id: s.id,
        name: s.name,
        prefix: s.prefix,
        issued: st.length,
        waiting: st.filter((t) => t.status === 'WAITING').length,
        completed: st.filter((t) => t.status === 'COMPLETED').length,
        noShow: st.filter((t) => t.status === 'NO_SHOW').length,
        avgWaitMinutes: average(waitTimes(st)),
      };
    });

  const byProvider = providers
    .map((p) => {
      const pt = tokens.filter((t) => t.providerId === p.id);
      return {
        ...p,
        service: p.service?.name ?? null,
        served: pt.filter((t) => t.status === 'COMPLETED').length,
        busy: pt.some((t) => t.status === 'CALLED' || t.status === 'SERVING'),
        avgServiceMinutes: average(serviceTimes(pt)),
      };
    })
    .sort((a, b) => b.served - a.served);

  return { kpis, hourly, trend, byService, byProvider };
};
