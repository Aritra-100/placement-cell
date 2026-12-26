import path from 'node:path';
import { ApiError } from '../../utils/APIError.js';
import { logger } from '../../config/logger.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import { scanBuffer } from '../../services/antivirus.js';
import { saveResumeFile, deleteResumeFile, resumePath, resumeExists } from '../../services/storage.js';
import { StudentProfile } from './students.model.js';

const MIME = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function detectType(buffer) {
  if (buffer.length > 5 && buffer.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf';
  const isZip = buffer.length > 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  if (isZip && buffer.includes('word/')) return 'docx';
  return null;
}

const safeName = (name) => path.basename(name).replace(/[^\w.\- ]/g, '_').slice(0, 100);

export const getMyProfile = (userId) => StudentProfile.findOne({ userId });

export const MIN_CGPA = 5.0;
// A student with no CGPA, or a CGPA below 5.0, is ineligible.
export const isEligible = (cgpa) => typeof cgpa === 'number' && !Number.isNaN(cgpa) && cgpa >= MIN_CGPA;

export async function saveProfile(userId, data) {
    const existing = await StudentProfile.findOne({ userId });
    const update = { ...data };

    // Eligibility follows the CGPA. A placed student is never changed.
    if (!existing || existing.placementStatus !== 'placed') {
        const cgpa = data.cgpa !== undefined ? data.cgpa : existing?.cgpa;
        update.placementStatus = isEligible(cgpa) ? 'not_placed' : 'ineligible';
    }

    try {
        return await StudentProfile.findOneAndUpdate(
            { userId },
            { $set: update },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        );
    } catch (err) {
        if (err.code === 11000 && err.keyPattern?.studentId) {
        throw ApiError.conflict('This student ID is already registered');
        }
        throw err;
    }
}

export async function saveResume(userId, file) {
    if (!file) throw ApiError.badRequest('Attach a PDF or DOCX file in the "resume" field');

    const ext = detectType(file.buffer);
    if (!ext) throw ApiError.validation('The file is not a valid PDF or DOCX document');
    if (path.extname(file.originalname).toLowerCase() !== `.${ext}`) {
        throw ApiError.validation('The file extension does not match its content');
    }

    const profile = await StudentProfile.findOne({ userId });
    if (!profile) throw ApiError.badRequest('Complete your profile before uploading a resume');

    let scan;
    try {
        scan = await scanBuffer(file.buffer);
    } catch (err) {
        logger.error({ err }, 'Virus scan failed');
        throw new ApiError(503, 'The file could not be scanned right now, please try again', { code: 'SCAN_UNAVAILABLE' });
    }
    if (scan.status === 'infected') {
        logger.warn({ userId, signature: scan.signature }, 'Infected upload rejected');
        throw ApiError.validation('The file was rejected because it contains a virus', { code: 'FILE_INFECTED' });
    }

    const oldKey = profile.resume?.key;
    profile.resume = {
        key: await saveResumeFile(file.buffer, ext),
        originalName: safeName(file.originalname),
        mime: MIME[ext],
        size: file.size,
        scanStatus: scan.status,
        uploadedAt: new Date(),
    };
    await profile.save();
    if (oldKey) await deleteResumeFile(oldKey);

    return profile;
}

export async function getResumeInfo(profile) {
    if (!profile?.resume?.key || !(await resumeExists(profile.resume.key))) {
        throw ApiError.notFound('No resume has been uploaded');
    }
    return { filePath: resumePath(profile.resume.key), mime: profile.resume.mime, name: profile.resume.originalName };
}

export async function listStudents(query) {
    const { page, limit, skip } = parsePagination(query);
    const filter = {};
    if (query.verification) filter['verification.status'] = query.verification;
    for (const key of ['department', 'program', 'batch', 'placementStatus']) {
        if (query[key] !== undefined) filter[key] = query[key];
    }

    const [items, total] = await Promise.all([
        StudentProfile.find(filter).populate('userId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
        StudentProfile.countDocuments(filter),
    ]);
    return paginated(items, total, { page, limit });
}

export async function getStudent(id) {
    const profile = await StudentProfile.findById(id).populate('userId', 'name email');
    if (!profile) throw ApiError.notFound('Student not found');
    return profile;
}

export async function setPlacementStatus(id, { placementStatus }) {
    const profile = await StudentProfile.findById(id);
    if (!profile) throw ApiError.notFound('Student not found');

    if (profile.placementStatus === 'placed') {
        throw ApiError.conflict('This student is already placed. The status cannot be changed.');
    }

    const eligible = isEligible(profile.cgpa);
    if (!eligible) {
        // keep the stored status in line with the CGPA rule
        if (profile.placementStatus !== 'ineligible') {
            profile.placementStatus = 'ineligible';
            await profile.save();
        }
        throw ApiError.conflict(`This student is ineligible (CGPA missing or below ${MIN_CGPA.toFixed(1)}).`);
    }
    if (placementStatus === 'ineligible') {
        throw ApiError.conflict(`Eligibility is decided by CGPA. This student has a CGPA of ${profile.cgpa}, so they are eligible.`);
    }

    profile.placementStatus = placementStatus;
    await profile.save();
    return profile;
}


// Coordinator checks the student's details and marks the profile verified or rejected.
export async function setVerification(id, reviewerId, { status, remarks }) {
    if (status === 'rejected' && !remarks) {
        throw ApiError.validation('Validation failed', {
            details: [{ field: 'remarks', message: 'remarks are required when rejecting a profile' }],
        });
    }
    const current = await StudentProfile.findById(id);
    if (!current) throw ApiError.notFound('Student not found');
    if (current.verification?.status === 'verified') {
        throw ApiError.conflict('This student is already verified.');
    }
    const profile = await StudentProfile.findByIdAndUpdate(
        id,
        { $set: { verification: { status, remarks: remarks || undefined, verifiedBy: reviewerId, verifiedAt: new Date() } } },
        { new: true }
    );
    if (!profile) throw ApiError.notFound('Student not found');
    return profile;
}