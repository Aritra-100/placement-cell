import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './interviews.service.js';

export const create = asyncHandler(async (req, res) => {
  const interview = await service.createInterview(req.user, req.valid.body);
  res.status(201).json({ data: { interview } });
});

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listInterviews(req.user, req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
  const interview = await service.getInterview(req.valid.params.id, req.user);
  res.json({ data: { interview } });
});

export const update = asyncHandler(async (req, res) => {
  const interview = await service.updateInterview(req.valid.params.id, req.user, req.valid.body);
  res.json({ data: { interview } });
});

export const cancel = asyncHandler(async (req, res) => {
  const interview = await service.cancelInterview(req.valid.params.id, req.user);
  res.json({ data: { interview } });
});

export const outcome = asyncHandler(async (req, res) => {
  const interview = await service.recordOutcome(req.valid.params.id, req.user, req.valid.body);
  res.json({ data: { interview } });
});