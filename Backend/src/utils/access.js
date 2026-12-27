import { ApiError } from './ApiError.js';

// Admins and front desk operate every queue in their organization;
// providers operate only the service they are assigned to.
export const canOperateService = (user, service) => {
  if (service.organizationId !== user.organizationId) return false;
  if (user.role === 'ADMIN' || user.role === 'RECEPTIONIST') return true;
  return user.role === 'PROVIDER' && user.serviceId === service.id;
};

export const assertCanOperate = (user, service) => {
  if (!canOperateService(user, service)) throw ApiError.forbidden('You do not manage this queue');
};

export const assertSameOrganization = (user, entity) => {
  if (!entity || entity.organizationId !== user.organizationId) throw ApiError.notFound();
};
