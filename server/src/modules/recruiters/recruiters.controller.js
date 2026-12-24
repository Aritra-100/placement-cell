import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './recruiters.service.js';
import { notify } from '../notifications/notifications.service.js';
import { recordAudit } from '../audit/audit.service.js';
import { coordinatorUserIds, recruiterUserIds } from '../../services/events.js';

export const createProfile = asyncHandler(async (req, res) => {
  const data = await service.createProfile(req.user.id, req.valid.body);
  await notify(await coordinatorUserIds(), {
    type: 'company',
    title: 'New company awaiting approval',
    message: `${data.company.name} has registered and needs approval.`,
    relatedType: 'Company',
    relatedId: data.company.id,
  });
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
  await recordAudit(req, {
    action: `company.${company.status}`,
    entityType: 'Company',
    entityId: company.id,
    summary: `Company "${company.name}" ${company.status}`,
    meta: { note: company.reviewNote },
  });
  await notify(await recruiterUserIds(company._id), {
    type: 'company',
    title: company.status === 'approved' ? 'Your company was approved' : 'Your company was rejected',
    message: company.status === 'approved' ? 'You can now post jobs.' : `Reason: ${company.reviewNote}`,
    relatedType: 'Company',
    relatedId: company.id,
  });
  res.json({ data: { company } });
});