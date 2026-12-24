import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './jobs.service.js';

export const create = asyncHandler(async (req, res) => {
  const job = await service.createJob(req.company, req.user.id, req.valid.body);
  res.status(201).json({ data: { job } });
});

export const update = asyncHandler(async (req, res) => {
  const job = await service.updateJob(req.company._id, req.valid.params.id, req.valid.body);
  res.json({ data: { job } });
});

export const close = asyncHandler(async (req, res) => {
  const job = await service.closeJob(req.company._id, req.valid.params.id);
  res.json({ data: { job } });
});

export const listMine = asyncHandler(async (req, res) => {
  res.json(await service.listMine(req.company._id, req.valid.query));
});

export const listAll = asyncHandler(async (req, res) => {
  res.json(await service.listAll(req.valid.query));
});

export const listOpen = asyncHandler(async (req, res) => {
  res.json(await service.listOpen(req.valid.query, req.user));
});

export const getOne = asyncHandler(async (req, res) => {
  const job = await service.getJob(req.valid.params.id, req.user);
  res.json({ data: { job } });
});

export const setApproval = asyncHandler(async (req, res) => {
  const job = await service.setApproval(req.valid.params.id, req.user.id, req.valid.body);
  res.json({ data: { job } });
});