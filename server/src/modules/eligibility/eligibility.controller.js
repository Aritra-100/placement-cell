import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './eligibility.service.js';

export const checkMine = asyncHandler(async (req, res) => {
  res.json({ data: await service.checkMyEligibility(req.user.id, req.valid.params.jobId) });
});

export const checkStudent = asyncHandler(async (req, res) => {
  const { jobId, profileId } = req.valid.params;
  res.json({ data: await service.checkStudentEligibility(profileId, jobId) });
});