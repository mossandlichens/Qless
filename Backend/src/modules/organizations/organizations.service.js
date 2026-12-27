import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { today } from '../../utils/date.js';

// Public catalogue for customers: organizations with their active services and live queue length.
export const listPublic = async ({ industry, q }) => {
  const organizations = await prisma.organization.findMany({
    where: {
      ...(industry && { industry }),
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { address: { contains: q, mode: 'insensitive' } },
          { services: { some: { name: { contains: q, mode: 'insensitive' }, isActive: true } } },
        ],
      }),
      services: { some: { isActive: true } },
    },
    select: {
      id: true,
      name: true,
      industry: true,
      address: true,
      phone: true,
      services: { where: { isActive: true }, orderBy: { name: 'asc' } },
    },
    orderBy: { name: 'asc' },
  });

  const counts = await prisma.token.groupBy({
    by: ['serviceId'],
    where: { serviceDate: today(), status: 'WAITING' },
    _count: { _all: true },
  });
  const waitingBy = Object.fromEntries(counts.map((c) => [c.serviceId, c._count._all]));

  return organizations.map((o) => ({
    ...o,
    services: o.services.map((s) => {
      const waitingCount = waitingBy[s.id] ?? 0;
      return { ...s, waitingCount, estimatedWaitMinutes: waitingCount * s.avgServiceMinutes };
    }),
  }));
};

export const getMine = async (organizationId) => {
  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    include: { _count: { select: { services: true, users: true } } },
  });
  if (!org) throw ApiError.notFound('Organization not found');
  return org;
};

export const updateMine = (organizationId, data) => prisma.organization.update({ where: { id: organizationId }, data });
