import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './applications.service.js';

export const create = asyncHandler(async (req, res) => {
  const application = await service.applyToJob(req.user, req.valid.body);
  res.status(201).json({ data: { application } });
});

export const listMine = asyncHandler(async (req, res) => {
  res.json(await service.listMine(req.user.id, req.valid.query));
});

export const listForJob = asyncHandler(async (req, res) => {
  res.json(await service.listForJob(req.valid.params.jobId, req.user, req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
  const application = await service.getApplication(req.valid.params.id, req.user);
  res.json({ data: { application } });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await service.updateStatus(req.valid.params.id, req.user, req.valid.body);
  res.json({ data: { application } });
});

export const withdraw = asyncHandler(async (req, res) => {
  const application = await service.withdraw(req.valid.params.id, req.user);
  res.json({ data: { application } });
});