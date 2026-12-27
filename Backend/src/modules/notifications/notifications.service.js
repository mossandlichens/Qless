import { prisma } from '../../config/prisma.js';
import { pushToUser } from './notifications.hub.js';

export const notify = async ({ userId, tokenId, type, message }) => {
  const notification = await prisma.notification.create({ data: { userId, tokenId, type, message } });
  pushToUser(userId, 'notification', notification);
  return notification;
};

export const hasNotification = async (tokenId, type) =>
  (await prisma.notification.count({ where: { tokenId, type } })) > 0;

export const list = (userId) =>
  prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });

export const unreadCount = (userId) => prisma.notification.count({ where: { userId, isRead: false } });

export const markRead = (userId, id) =>
  prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true } });

export const markAllRead = (userId) =>
  prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
