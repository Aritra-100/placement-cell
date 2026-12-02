import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './recruiters.service.js';

export const createProfile = asyncHandler(async (req, res) => {
  const data = await service.createProfile(req.user.id, req.valid.body);
  res.status(201).json({ data });
});

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ data: await service.getProfile(req.user.id) });
});

export const listCompanies = asyncHandler(async (req, res) => {
  res.json(await service.listCompanies(req.valid.query));
});

export const setCompanyApproval = asyncHandler(async (req, res) => {
  const company = await service.setCompanyApproval(req.valid.params.id, req.user.id, req.valid.body);
  res.json({ data: { company } });
});
