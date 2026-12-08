import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './notifications.service.js';

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listMine(req.user.id, req.valid.query));
});

export const unreadCount = asyncHandler(async (req, res) => {
  res.json({ data: { unreadCount: await service.unreadCount(req.user.id) } });
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await service.markRead(req.valid.params.id, req.user.id);
  res.json({ data: { notification } });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const updated = await service.markAllRead(req.user.id);
  res.json({ data: { updated } });
});

export const remove = asyncHandler(async (req, res) => {
  await service.remove(req.valid.params.id, req.user.id);
  res.json({ data: { deleted: true } });
});