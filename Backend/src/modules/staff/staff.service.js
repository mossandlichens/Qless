import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { assertSameOrganization } from '../../utils/access.js';
import { publicUser } from '../auth/auth.service.js';

const include = { service: { select: { id: true, name: true } } };

export const list = async (user, { role, q }) => {
  const staff = await prisma.user.findMany({
    where: {
      organizationId: user.organizationId,
      role: role ?? { not: 'CUSTOMER' },
      ...(q && { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }] }),
    },
    include,
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  });
  return staff.map(publicUser);
};

const assertServiceInOrg = async (user, serviceId) => {
  if (!serviceId) return;
  assertSameOrganization(user, await prisma.service.findUnique({ where: { id: serviceId } }));
};

export const create = async (user, { password, ...data }) => {
  if (await prisma.user.findUnique({ where: { email: data.email } })) throw ApiError.conflict('Email already registered');
  if (data.role === 'PROVIDER' && !data.serviceId) throw ApiError.badRequest('Providers must be assigned to a service');
  await assertServiceInOrg(user, data.serviceId);
  const created = await prisma.user.create({
    data: {
      ...data,
      serviceId: data.role === 'PROVIDER' ? data.serviceId : null,
      organizationId: user.organizationId,
      passwordHash: await bcrypt.hash(password, 10),
    },
    include,
  });
  return publicUser(created);
};

export const update = async (user, id, { password, ...data }) => {
  const target = await prisma.user.findUnique({ where: { id } });
  assertSameOrganization(user, target);
  if (target.id === user.id && (data.isActive === false || (data.role && data.role !== 'ADMIN'))) {
    throw ApiError.badRequest('You cannot disable or demote your own account');
  }
  const role = data.role ?? target.role;
  const serviceId = data.serviceId !== undefined ? data.serviceId : target.serviceId;
  if (role === 'PROVIDER' && !serviceId) throw ApiError.badRequest('Providers must be assigned to a service');
  await assertServiceInOrg(user, serviceId);

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...data,
      serviceId: role === 'PROVIDER' ? serviceId : null,
      ...(password && { passwordHash: await bcrypt.hash(password, 10) }),
    },
    include,
  });
  // Disabling or resetting a password ends that person's sessions.
  if (data.isActive === false || password) {
    await prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
  }
  return publicUser(updated);
};
