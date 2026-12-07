import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './audit.service.js';

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listLogs(req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
  const log = await service.getLog(req.valid.params.id);
  res.json({ data: { log } });
});

export const verify = asyncHandler(async (req, res) => {
  res.json({ data: await service.verifyChain() });
});