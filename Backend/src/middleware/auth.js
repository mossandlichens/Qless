import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/jwt.js';

export const STAFF_ROLES = ['ADMIN', 'RECEPTIONIST', 'PROVIDER'];

export const authenticate = async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(ApiError.unauthorized('Missing access token'));

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return next(ApiError.unauthorized('Invalid or expired access token'));
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, name: true, role: true, organizationId: true, serviceId: true, isActive: true },
  });
  if (!user?.isActive) return next(ApiError.unauthorized('Account is disabled'));
  req.user = user;
  next();
};

export const authorize =
  (...roles) =>
  (req, _res, next) =>
    roles.includes(req.user?.role) ? next() : next(ApiError.forbidden());

// Staff routes always operate inside the caller's own organization.
export const requireOrganization = (req, _res, next) =>
  req.user?.organizationId ? next() : next(ApiError.forbidden('No organization assigned'));
