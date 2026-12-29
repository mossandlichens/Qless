import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { today } from '../../utils/date.js';
import { assertCanOperate, canOperateService } from '../../utils/access.js';
import { notify, hasNotification } from '../notifications/notifications.service.js';
import { pushToOrg, pushToUser } from '../notifications/notifications.hub.js';

export const ACTIVE = ['WAITING', 'CALLED', 'SERVING'];
export const IN_SERVICE = ['CALLED', 'SERVING'];
// Priority tokens (elderly, emergency, transfers) go first, then first-come-first-served.
export const QUEUE_ORDER = [{ priority: 'desc' }, { number: 'asc' }];
const ALMOST_TURN_POSITION = 2;

const tokenInclude = {
  service: { include: { organization: { select: { id: true, name: true, industry: true } } } },
  provider: { select: { id: true, name: true, title: true, room: true } },
};

const minutesBetween = (a, b) => (b - a) / 60_000;
const average = (xs) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : 0);

// ---------- Position & ETA ----------

export const getPosition = async (token) => {
  if (token.status !== 'WAITING') return 0;
  const ahead = await prisma.token.count({
    where: {
      serviceId: token.serviceId,
      serviceDate: token.serviceDate,
      status: 'WAITING',
      OR: [{ priority: { gt: token.priority } }, { priority: token.priority, number: { lt: token.number } }],
    },
  });
  return ahead + 1;
};

export const withQueueInfo = async (token) => {
  const position = await getPosition(token);
  const avg = token.service?.avgServiceMinutes ?? 10;
  return { ...token, position, estimatedWaitMinutes: Math.max(position - 1, 0) * avg };
};

// ---------- Issuing tokens (online, walk-in, transfer) ----------

// Next number = today's max + 1. Concurrent issues can pick the same number;
// the unique constraint rejects one and we retry.
export const issueToken = async (service, data) => {
  if (!service.isActive) throw ApiError.badRequest('This service is not accepting tokens');
  const serviceDate = today();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { _max } = await prisma.token.aggregate({ where: { serviceId: service.id, serviceDate }, _max: { number: true } });
    const number = (_max.number ?? 0) + 1;
    try {
      return await prisma.token.create({
        data: {
          ...data,
          number,
          displayCode: `${service.prefix}-${String(number).padStart(3, '0')}`,
          serviceDate,
          serviceId: service.id,
        },
        include: tokenInclude,
      });
    } catch (err) {
      if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')) throw err;
    }
  }
  throw ApiError.conflict('Queue is busy, please try again');
};

// ---------- Real-time fan-out ----------

// Pings staff dashboards / display boards, sends each waiting customer their
// new position, and a one-time "almost your turn" alert near the front.
export const emitQueueChange = async (service) => {
  pushToOrg(service.organizationId, 'queue', { serviceId: service.id });
  const waiting = await prisma.token.findMany({
    where: { serviceId: service.id, serviceDate: today(), status: 'WAITING' },
    orderBy: QUEUE_ORDER,
  });

  await Promise.all(
    waiting.map(async (token, i) => {
      if (!token.userId) return;
      const position = i + 1;
      pushToUser(token.userId, 'queue', { tokenId: token.id, serviceId: service.id, position });
      if (position <= ALMOST_TURN_POSITION && !(await hasNotification(token.id, 'ALMOST_TURN'))) {
        await notify({
          userId: token.userId,
          tokenId: token.id,
          type: 'ALMOST_TURN',
          message: `${token.displayCode}: you are #${position} in line at ${service.name}. Please be ready.`,
        });
      }
    }),
  );
};

const notifyCustomer = (token, type, message) =>
  token.userId ? notify({ userId: token.userId, tokenId: token.id, type, message }) : null;

// Staff alerts: providers hear when a priority or referred person joins their queue;
// the front desk hears about missed turns, since those customers are sent to the desk.
const notifyStaff = async (where, token, type, message) => {
  const staff = await prisma.user.findMany({ where: { ...where, isActive: true }, select: { id: true } });
  await Promise.all(staff.map((u) => notify({ userId: u.id, tokenId: token.id, type, message })));
};

// ---------- Read models ----------

const summarize = (service, tokens) => {
  const inService = tokens.filter((t) => IN_SERVICE.includes(t.status));
  const waiting = tokens.filter((t) => t.status === 'WAITING');
  const completed = tokens.filter((t) => t.status === 'COMPLETED');
  const waits = tokens.filter((t) => t.calledAt).map((t) => minutesBetween(t.createdAt, t.calledAt));
  return {
    id: service.id,
    name: service.name,
    prefix: service.prefix,
    avgServiceMinutes: service.avgServiceMinutes,
    isActive: service.isActive,
    providers: service.providers,
    nowServing: inService.map((t) => ({
      id: t.id,
      displayCode: t.displayCode,
      status: t.status,
      room: t.provider?.room ?? null,
      providerName: t.provider?.name ?? null,
    })),
    upNext: waiting.slice(0, 5).map((t) => ({ id: t.id, displayCode: t.displayCode, priority: t.priority })),
    waitingCount: waiting.length,
    completedCount: completed.length,
    avgWaitMinutes: average(waits),
    estimatedWaitMinutes: waiting.length * service.avgServiceMinutes,
  };
};

const loadServiceBoards = async (where) => {
  const services = await prisma.service.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      providers: { where: { isActive: true }, select: { id: true, name: true, title: true, room: true } },
      tokens: {
        where: { serviceDate: today() },
        orderBy: QUEUE_ORDER,
        include: { provider: { select: { name: true, room: true } } },
      },
    },
  });
  return services.map(({ tokens, ...service }) => summarize(service, tokens));
};

export const getOverview = (user) =>
  loadServiceBoards({
    organizationId: user.organizationId,
    isActive: true,
    ...(user.role === 'PROVIDER' && { id: user.serviceId ?? '__none__' }),
  });

export const getPublicBoard = async (organizationId) => {
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { id: true, name: true, industry: true },
  });
  if (!organization) throw ApiError.notFound('Organization not found');
  const services = await loadServiceBoards({ organizationId, isActive: true });
  // Public screens only get ticket codes and rooms – no names.
  return {
    organization,
    services: services.map(({ providers, nowServing, ...s }) => ({
      ...s,
      nowServing: nowServing.map(({ providerName, ...t }) => t),
    })),
  };
};

export const getManageView = async (user, serviceId) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: { providers: { where: { isActive: true }, select: { id: true, name: true, title: true, room: true } } },
  });
  if (!service) throw ApiError.notFound('Service not found');
  assertCanOperate(user, service);

  const tokens = await prisma.token.findMany({
    where: { serviceId, serviceDate: today() },
    orderBy: QUEUE_ORDER,
    include: { provider: { select: { id: true, name: true, room: true } } },
  });
  const active = [...tokens.filter((t) => IN_SERVICE.includes(t.status)), ...tokens.filter((t) => t.status === 'WAITING')];
  const finished = tokens
    .filter((t) => !ACTIVE.includes(t.status))
    .sort((a, b) => (b.completedAt ?? b.updatedAt) - (a.completedAt ?? a.updatedAt));

  const myCurrent = user.role === 'PROVIDER' ? (active.find((t) => t.providerId === user.id && IN_SERVICE.includes(t.status)) ?? null) : null;
  return { ...summarize({ ...service }, tokens), service, active, finished, myCurrent };
};

export const listTodayTokens = async (user, { serviceId, status, q }) => {
  const services = await prisma.service.findMany({ where: { organizationId: user.organizationId }, select: { id: true, organizationId: true } });
  const allowed = services.filter((s) => canOperateService(user, s)).map((s) => s.id);
  return prisma.token.findMany({
    where: {
      serviceDate: today(),
      serviceId: serviceId ? (allowed.includes(serviceId) ? serviceId : '__none__') : { in: allowed },
      ...(status && { status }),
      ...(q && {
        OR: [
          { displayCode: { contains: q, mode: 'insensitive' } },
          { customerName: { contains: q, mode: 'insensitive' } },
          { customerPhone: { contains: q } },
        ],
      }),
    },
    include: { service: { select: { id: true, name: true } }, provider: { select: { id: true, name: true, room: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
};

// ---------- Commands ----------

const loadService = async (serviceId) => {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) throw ApiError.notFound('Service not found');
  return service;
};

const loadToken = async (user, tokenId) => {
  const token = await prisma.token.findUnique({ where: { id: tokenId }, include: { service: true } });
  if (!token) throw ApiError.notFound('Token not found');
  assertCanOperate(user, token.service);
  return token;
};

export const issueWalkIn = async (user, serviceId, { customerName, customerPhone, priority }) => {
  const service = await loadService(serviceId);
  assertCanOperate(user, service);
  const token = await issueToken(service, {
    source: 'WALK_IN',
    customerName,
    customerPhone: customerPhone || null,
    priority: priority ? 1 : 0,
  });
  if (priority) {
    await notifyStaff({ serviceId: service.id, role: 'PROVIDER' }, token, 'PRIORITY_ARRIVED', `${token.displayCode} (${customerName}) joined your queue with priority.`);
  }
  await emitQueueChange(service);
  return withQueueInfo(token);
};

const callToken = async (user, token, service) => {
  if (user.role === 'PROVIDER') {
    const holding = await prisma.token.findFirst({
      where: { providerId: user.id, serviceDate: today(), status: { in: IN_SERVICE } },
    });
    if (holding) throw ApiError.conflict(`Finish ${holding.displayCode} before calling the next one`);
  }
  const provider = user.role === 'PROVIDER' ? await prisma.user.findUnique({ where: { id: user.id } }) : null;

  const updated = await prisma.token.update({
    where: { id: token.id },
    data: { status: 'CALLED', calledAt: new Date(), ...(provider && { providerId: provider.id }) },
    include: tokenInclude,
  });
  const where = provider?.room ? `Please proceed to ${provider.room}` : `Please proceed to the ${service.name} desk`;
  await notifyCustomer(updated, 'TOKEN_CALLED', `It's your turn! ${updated.displayCode} — ${where}.`);
  await emitQueueChange(service);
  return updated;
};

export const callNext = async (user, serviceId) => {
  const service = await loadService(serviceId);
  assertCanOperate(user, service);
  const next = await prisma.token.findFirst({
    where: { serviceId, serviceDate: today(), status: 'WAITING' },
    orderBy: QUEUE_ORDER,
  });
  if (!next) throw ApiError.notFound('No one is waiting');
  return callToken(user, next, service);
};

export const callSpecific = async (user, tokenId) => {
  const token = await loadToken(user, tokenId);
  if (token.status !== 'WAITING') throw ApiError.badRequest('Only waiting tokens can be called');
  return callToken(user, token, token.service);
};

export const recall = async (user, tokenId) => {
  const token = await loadToken(user, tokenId);
  if (token.status !== 'CALLED') throw ApiError.badRequest('Only called tokens can be recalled');
  await notifyCustomer(token, 'TOKEN_RECALLED', `Reminder: ${token.displayCode} is being called at ${token.service.name}.`);
  pushToOrg(token.service.organizationId, 'queue', { serviceId: token.serviceId, recall: token.id });
  return token;
};

const TRANSITIONS = {
  WAITING: ['CANCELLED'],
  CALLED: ['SERVING', 'COMPLETED', 'NO_SHOW'],
  SERVING: ['COMPLETED'],
};

const STATUS_MESSAGES = {
  SERVING: (t) => `${t.displayCode} is now being served.`,
  COMPLETED: (t) => `${t.displayCode} is complete. Thank you for visiting!`,
  NO_SHOW: (t) => `${t.displayCode} was marked as missed. Please contact the front desk.`,
  CANCELLED: (t) => `${t.displayCode} was cancelled by the front desk.`,
};

export const updateStatus = async (user, tokenId, { status, notes }) => {
  const current = await loadToken(user, tokenId);
  if (!TRANSITIONS[current.status]?.includes(status)) {
    throw ApiError.badRequest(`Cannot move a ${current.status.toLowerCase()} token to ${status.toLowerCase()}`);
  }
  const token = await prisma.token.update({
    where: { id: tokenId },
    data: {
      status,
      ...(notes !== undefined && { notes }),
      ...(status === 'SERVING' && { servedAt: new Date() }),
      ...(status === 'COMPLETED' && { completedAt: new Date(), servedAt: current.servedAt ?? new Date() }),
      ...(user.role === 'PROVIDER' && !current.providerId && { providerId: user.id }),
    },
    include: tokenInclude,
  });
  await notifyCustomer(token, `TOKEN_${status}`, STATUS_MESSAGES[status](token));
  if (status === 'NO_SHOW') {
    await notifyStaff(
      { organizationId: current.service.organizationId, role: 'RECEPTIONIST' },
      token,
      'TOKEN_MISSED',
      `${token.displayCode} (${token.customerName}) missed their turn at ${current.service.name}. They may come to the desk.`,
    );
  }
  await emitQueueChange(current.service);
  return token;
};

// Closes the token here and re-queues the same customer in another service
// (e.g. doctor → laboratory) with priority so they don't wait twice.
export const transfer = async (user, tokenId, { serviceId, notes }) => {
  const current = await loadToken(user, tokenId);
  if (!ACTIVE.includes(current.status)) throw ApiError.badRequest('Only active tokens can be transferred');
  const target = await loadService(serviceId);
  if (target.organizationId !== current.service.organizationId) throw ApiError.badRequest('Invalid target service');
  if (target.id === current.serviceId) throw ApiError.badRequest('Choose a different service');

  await prisma.token.update({
    where: { id: tokenId },
    data: { status: 'TRANSFERRED', completedAt: new Date(), notes: notes ?? current.notes },
  });
  const next = await issueToken(target, {
    source: 'TRANSFER',
    priority: 1,
    userId: current.userId,
    customerName: current.customerName,
    customerPhone: current.customerPhone,
    transferredFromId: current.id,
    notes: notes ?? null,
  });
  await notifyCustomer(
    next,
    'TOKEN_TRANSFERRED',
    `You have been referred to ${target.name}. Your new token is ${next.displayCode} (priority).`,
  );
  await notifyStaff(
    { serviceId: target.id, role: 'PROVIDER' },
    next,
    'REFERRAL_ARRIVED',
    `${next.displayCode} (${next.customerName}) was referred from ${current.service.name} and joins your queue with priority.`,
  );
  await Promise.all([emitQueueChange(current.service), emitQueueChange(target)]);
  return withQueueInfo(next);
};

export const setPriority = async (user, tokenId, priority) => {
  const current = await loadToken(user, tokenId);
  if (current.status !== 'WAITING') throw ApiError.badRequest('Only waiting tokens can be re-prioritised');
  const token = await prisma.token.update({ where: { id: tokenId }, data: { priority: priority ? 1 : 0 } });
  await emitQueueChange(current.service);
  return token;
};

export const saveNotes = async (user, tokenId, notes) => {
  await loadToken(user, tokenId);
  return prisma.token.update({ where: { id: tokenId }, data: { notes } });
};
