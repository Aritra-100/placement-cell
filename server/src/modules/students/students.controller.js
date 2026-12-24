import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './students.service.js';
import { notify } from '../notifications/notifications.service.js';
import { recordAudit } from '../audit/audit.service.js';

function sendResume(res, next, { filePath, mime, name }) {
    res.type(mime);
    res.set('Content-Disposition', `inline; filename="${name}"`);
    res.sendFile(filePath, (err) => err && next(err));
}

export const getMe = asyncHandler(async (req, res) => {
    const profile = await service.getMyProfile(req.user.id);
    res.json({ data: { profile } });
});

export const putMe = asyncHandler(async (req, res) => {
    const profile = await service.saveProfile(
        req.user.id,
        req.valid.body
    );

    res.status(200).json({
        data: { profile }
    });
});

export const postResume = asyncHandler(async (req, res) => {
    const profile = await service.saveResume(req.user.id, req.file);
    res.json({ data: { profile } });
});

export const getMyResume = asyncHandler(async (req, res, next) => {
    const profile = await service.getMyProfile(req.user.id);
    sendResume(res, next, await service.getResumeInfo(profile));
});

export const list = asyncHandler(async (req, res) => {
    res.json(await service.listStudents(req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
    const profile = await service.getStudent(req.valid.params.id);
    res.json({ data: { profile } });
});

export const getOneResume = asyncHandler(async (req, res, next) => {
    const profile = await service.getStudent(req.valid.params.id);
    sendResume(res, next, await service.getResumeInfo(profile));
});

export const setPlacementStatus = asyncHandler(async (req, res) => {
    const profile = await service.setPlacementStatus(req.valid.params.id, req.valid.body);
    res.json({ data: { profile } });
});

export const setVerification = asyncHandler(async (req, res) => {
    const profile = await service.setVerification(req.valid.params.id, req.user.id, req.valid.body);
    await recordAudit(req, {
        action: `student.${profile.verification.status}`,
        entityType: 'StudentProfile',
        entityId: profile.id,
        summary: `Student profile ${profile.studentId} ${profile.verification.status}`,
        meta: { remarks: profile.verification.remarks },
    });
    await notify(profile.userId, {
        type: 'general',
        title: profile.verification.status === 'verified' ? 'Your profile was verified' : 'Your profile was rejected',
        message: profile.verification.status === 'verified'
            ? 'The placement cell verified your details.'
            : `Reason: ${profile.verification.remarks}. Update your profile to be verified again.`,
    });
    res.json({ data: { profile } });
});