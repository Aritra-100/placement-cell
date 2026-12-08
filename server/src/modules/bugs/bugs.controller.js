import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './bugs.service.js';

export const create = asyncHandler(async (req, res) => {
  const bug = await service.createBug(req.user, req.valid.body);
  res.status(201).json({ data: { bug } });
});

export const listMine = asyncHandler(async (req, res) => {
  res.json(await service.listMine(req.user.id, req.valid.query));
});

export const listAll = asyncHandler(async (req, res) => {
  res.json(await service.listAll(req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
  const bug = await service.getBug(req.valid.params.id, req.user);
  res.json({ data: { bug } });
});

export const update = asyncHandler(async (req, res) => {
  const bug = await service.updateBug(req.valid.params.id, req.valid.body);
  res.json({ data: { bug } });
});