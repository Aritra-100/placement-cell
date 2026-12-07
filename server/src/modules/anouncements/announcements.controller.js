import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './announcements.service.js';

export const create = asyncHandler(async (req, res) => {
    const announcement = await service.createAnnouncement(req.user.id, req.valid.body);
    res.status(201).json({ data: { announcement } });
});

export const list = asyncHandler(async (req, res) => {
    res.json(await service.listAnnouncements(req.user, req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
    const announcement = await service.getAnnouncement(req.valid.params.id, req.user);
    res.json({ data: { announcement } });
});

export const update = asyncHandler(async (req, res) => {
    const announcement = await service.updateAnnouncement(req.valid.params.id, req.valid.body);
    res.json({ data: { announcement } })
});

export const archive = asyncHandler(async (req, res) => {
    const announcement = await service.archiveAnnouncement(req.valid.params.id);
    res.json({ data: { announcement } });
});