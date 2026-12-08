import { ApiError } from '../../utils/APIError.js';
import { logger } from '../../config/logger.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import { Notification } from './notifications.model.js';

export async function notify(userIds, { type = 'general', title, message, relatedType, relatedId }) {
  try {
    const ids = [...new Set([].concat(userIds).filter(Boolean).map(String))];
    if (ids.length === 0) return;
    await Notification.insertMany(
      ids.map((recipientId) => ({ recipientId, type, title, message, relatedType, relatedId }))
    );
  } catch (err) {
    logger.error({ err, title }, 'Could not create notifications');
  }
}

export async function listMine(userId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { recipientId: userId };
  if (query.unread === true) filter.readAt = { $exists: false };
  if (query.type) filter.type = query.type;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipientId: userId, readAt: { $exists: false } }),
  ]);
  const result = paginated(items, total, { page, limit });
  result.meta.unreadCount = unreadCount;
  return result;
}

export function unreadCount(userId) {
  return Notification.countDocuments({ recipientId: userId, readAt: { $exists: false } });
}

export async function markRead(id, userId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipientId: userId, readAt: { $exists: false } },
    { $set: { readAt: new Date() } },
    { new: true }
  );
  if (notification) return notification;

  // already read
  const existing = await Notification.findOne({ _id: id, recipientId: userId });
  if (!existing) throw ApiError.notFound('Notification not found');
  return existing;
}

export async function markAllRead(userId) {
  const result = await Notification.updateMany(
    { recipientId: userId, readAt: { $exists: false } },
    { $set: { readAt: new Date() } }
  );
  return result.modifiedCount;
}

export async function remove(id, userId) {
  const deleted = await Notification.findOneAndDelete({ _id: id, recipientId: userId });
  if (!deleted) throw ApiError.notFound('Notification not found');
}