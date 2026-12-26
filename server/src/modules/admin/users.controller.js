import { asyncHandler } from "../../utils/asyncHandler.js";
import { recordAudit } from '../audit/audit.service.js';
import * as service from './users.service.js';

export const create = asyncHandler(async (req, res) => {
    const user = await service.createUser(req.valid.body);
    await recordAudit(req, { action: 'user.created', entityType: 'User', entityId: user.id, summary: `${user.role} account crreated for ${user.email}` });
    res.status(201).json({ data: { user } });
});

export const list = asyncHandler(async (req, res) => {
    res.json(await service.listUsers(req.valid.query));
});

export const setStatus = asyncHandler(async(req, res) => {
    const user = await service.setUserStatus(req.valid.params.id, req.user.id, req.valid.body);
    await recordAudit(req, { action: `user.${user.status}`, entityType: 'User', entityId: user.id, summary: `Account ${user.email} ${user.status}` });
    res.json({ data: { user } });
})