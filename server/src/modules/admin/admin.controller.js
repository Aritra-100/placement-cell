import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './admin.service.js';

export const getDashboardStatistics = asyncHandler(async (req, res) => {
  res.json({ data: await service.getDashboardStatistics() });
});

export const getRecentApplications = asyncHandler(async (req, res) => {
  const applications = await service.getRecentApplications(req.valid.query.limit);
  res.json({ data: applications });
});
