import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { assertSameOrganization } from '../../utils/access.js';

export const list = (user) =>
  prisma.service.findMany({
    where: { organizationId: user.organizationId, ...(user.role !== 'ADMIN' && { isActive: true }) },
    include: {
      providers: { where: { isActive: true }, select: { id: true, name: true, title: true, room: true } },
      _count: { select: { tokens: true } },
    },
    orderBy: { name: 'asc' },
  });

const assertUniquePrefix = async (organizationId, prefix, exceptId) => {
  const clash = await prisma.service.findFirst({ where: { organizationId, prefix, NOT: { id: exceptId } } });
  if (clash) throw ApiError.conflict(`Prefix "${prefix}" is already used by ${clash.name}`);
};

export const create = async (user, data) => {
  await assertUniquePrefix(user.organizationId, data.prefix);
  return prisma.service.create({ data: { ...data, organizationId: user.organizationId } });
};

// Services are never hard-deleted so token history stays intact; deactivate instead.
export const update = async (user, id, data) => {
  assertSameOrganization(user, await prisma.service.findUnique({ where: { id } }));
  if (data.prefix) await assertUniquePrefix(user.organizationId, data.prefix, id);
  return prisma.service.update({ where: { id }, data });
};
