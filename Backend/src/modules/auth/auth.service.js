import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { signAccessToken, generateRefreshToken, hashToken } from '../../utils/jwt.js';

const userInclude = {
  organization: { select: { id: true, name: true, industry: true } },
  service: { select: { id: true, name: true, prefix: true } },
};

export const publicUser = ({ passwordHash, ...user }) => user;

const issueTokens = async (user) => {
  const refreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86_400_000),
    },
  });
  return { user: publicUser(user), accessToken: signAccessToken(user), refreshToken };
};

export const register = async ({ name, email, phone, password }) => {
  if (await prisma.user.findUnique({ where: { email } })) throw ApiError.conflict('Email already registered');
  const user = await prisma.user.create({
    data: { name, email, phone, passwordHash: await bcrypt.hash(password, 10) },
    include: userInclude,
  });
  return issueTokens(user);
};

export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email }, include: userInclude });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Your account has been disabled. Contact your administrator.');
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return issueTokens(user);
};

// Demo sign-in: one seeded account per role (Luxe & Co. Hair Studio), no password needed.
// Only reachable when demo sign-in is enabled (see `demoLoginEnabled`).
const DEMO_ACCOUNTS = {
  ADMIN: 'admin@luxeco.test',
  RECEPTIONIST: 'frontdesk@luxeco.test',
  PROVIDER: 'stylist@luxeco.test',
  CUSTOMER: 'ava.collins@mail.test',
};

export const demoLogin = async ({ role }) => {
  const user = await prisma.user.findUnique({ where: { email: DEMO_ACCOUNTS[role] }, include: userInclude });
  if (!user || !user.isActive) throw ApiError.notFound('Demo data is not loaded. Run the seed first.');
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return issueTokens(user);
};

// Rotation: each refresh revokes the presented token and issues a new pair.
// Reuse of an already-revoked token revokes every session for that user.
export const refresh = async (refreshToken) => {
  if (!refreshToken) throw ApiError.unauthorized('Missing refresh token');
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    include: { user: { include: userInclude } },
  });
  if (!stored) throw ApiError.unauthorized('Invalid refresh token');
  if (stored.revokedAt) {
    await prisma.refreshToken.updateMany({ where: { userId: stored.userId, revokedAt: null }, data: { revokedAt: new Date() } });
    throw ApiError.unauthorized('Refresh token reuse detected');
  }
  if (stored.expiresAt < new Date()) throw ApiError.unauthorized('Refresh token expired');
  if (!stored.user.isActive) throw ApiError.unauthorized('Account is disabled');

  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  return issueTokens(stored.user);
};

export const logout = async (refreshToken) => {
  if (!refreshToken) return;
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
};

export const getMe = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: userInclude });
  if (!user) throw ApiError.notFound('User not found');
  return publicUser(user);
};

export const updateProfile = async (userId, { phone, ...data }) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { ...data, ...(phone !== undefined && { phone: phone || null }) },
    include: userInclude,
  });
  return publicUser(user);
};

// Changing the password signs out every other session.
export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(newPassword, 10) } }),
    prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  return issueTokens(await prisma.user.findUnique({ where: { id: userId }, include: userInclude }));
};
