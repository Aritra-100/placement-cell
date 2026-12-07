import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './analytics.service.js';

export const placements = asyncHandler(async (req, res) => {
  res.json({ data: await service.getPlacementAnalytics(req.valid.query) });
});

export const departments = asyncHandler(async (req, res) => {
  res.json({ data: await service.getDepartmentWisePlacements(req.valid.query) });
});

export const applications = asyncHandler(async (req, res) => {
  res.json({ data: await service.getApplicationStatistics() });
});

export const topCompanies = asyncHandler(async (req, res) => {
  res.json({ data: await service.getTopCompanies(req.valid.query.limit) });
});