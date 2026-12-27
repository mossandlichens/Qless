import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { today } from '../../utils/date.js';
import { notify } from '../notifications/notifications.service.js';
import { ACTIVE, withQueueInfo, issueToken, emitQueueChange } from '../queue/queue.service.js';

const include = {
  service: { include: { organization: { select: { id: true, name: true, industry: true, address: true } } } },
  provider: { select: { id: true, name: true, title: true, room: true } },
};

export const book = async (user, serviceId) => {
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || !service.isActive) throw ApiError.notFound('Service not available');

  const existing = await prisma.token.findFirst({
    where: { userId: user.id, serviceId, serviceDate: today(), status: { in: ACTIVE } },
  });
  if (existing) throw ApiError.conflict(`You already hold token ${existing.displayCode} for this service`);

  const { name, phone } = await prisma.user.findUnique({ where: { id: user.id } });
  const created = await issueToken(service, { source: 'ONLINE', userId: user.id, customerName: name, customerPhone: phone });
  const token = await withQueueInfo(created);
  await notify({
    userId: user.id,
    tokenId: token.id,
    type: 'TOKEN_BOOKED',
    message: `${token.displayCode} booked for ${service.name}. You are #${token.position} in line.`,
  });
  await emitQueueChange(service);
  return token;
};

export const listMine = async (userId) => {
  const tokens = await prisma.token.findMany({
    where: { userId },
    include,
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return Promise.all(tokens.map(withQueueInfo));
};

export const getOne = async (user, id) => {
  const token = await prisma.token.findUnique({ where: { id }, include });
  if (!token) throw ApiError.notFound('Token not found');
  const isOwner = token.userId === user.id;
  const isOrgStaff = user.role !== 'CUSTOMER' && token.service.organizationId === user.organizationId;
  if (!isOwner && !isOrgStaff) throw ApiError.notFound('Token not found');
  return withQueueInfo(token);
};

export const cancel = async (userId, id) => {
  const token = await prisma.token.findUnique({ where: { id }, include: { service: true } });
  if (!token || token.userId !== userId) throw ApiError.notFound('Token not found');
  if (token.status !== 'WAITING') throw ApiError.badRequest('Only waiting tokens can be cancelled');

  const updated = await prisma.token.update({ where: { id }, data: { status: 'CANCELLED' }, include });
  await notify({ userId, tokenId: id, type: 'TOKEN_CANCELLED', message: `${updated.displayCode} was cancelled.` });
  await emitQueueChange(token.service);
  return withQueueInfo(updated);
};
