import * as notifications from './notifications.service.js';
import { openStream } from './notifications.hub.js';

export const list = async (req, res) => {
  const [items, unread] = await Promise.all([notifications.list(req.user.id), notifications.unreadCount(req.user.id)]);
  res.json({ items, unread });
};

export const markRead = async (req, res) => {
  await notifications.markRead(req.user.id, req.params.id);
  res.status(204).end();
};

export const markAllRead = async (req, res) => {
  await notifications.markAllRead(req.user.id);
  res.status(204).end();
};

export const stream = (req, res) => {
  const channels = [`user:${req.user.id}`];
  if (req.user.organizationId) channels.push(`org:${req.user.organizationId}`);
  openStream(req, res, channels);
};
