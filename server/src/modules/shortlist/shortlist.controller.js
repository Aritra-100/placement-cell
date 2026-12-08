import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './shortlist.service.js';

export const shortlistOne = asyncHandler(async (req, res) => {
  const application = await service.shortlistOne(req.user, req.valid.body);
  res.json({ data: { application } });
});

export const shortlistMany = asyncHandler(async (req, res) => {
  res.json({ data: await service.shortlistMany(req.user, req.valid.body) });
});

export const listForJob = asyncHandler(async (req, res) => {
  res.json(await service.listShortlisted(req.valid.params.jobId, req.user, req.valid.query));
});