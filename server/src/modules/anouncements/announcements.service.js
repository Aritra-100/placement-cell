import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import '../auth/auth.model.js';
import { StudentProfile } from '../students/students.model.js';
import { Announcement } from './announcements.model.js';

const POPULATE = { path: 'publishedBy', select: 'name' };

function validationError(field, message) {
  return ApiError.validation('Validation failed', { details: [{ field, message }] });
}

const targets = (field, value) => ({
  $or: [{ [field]: { $size: 0 } }, ...(value !== undefined && value !== null ? [{ [field]: value }] : [])],
});

async function visibilityFilter(user, query) {
  const now = new Date();

  if (user.role === 'coordinator' || user.role === 'dev') {
    const status = query.status || 'active';
    if (status === 'archived') return { isArchived: true };
    if (status === 'expired') return { isArchived: false, expiresAt: { $lte: now } };
    return { isArchived: false, $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: now } }] };
  }

  const filter = {
    isArchived: false,
    audience: { $in: ['all', user.role] },
    $and: [{ $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: now } }] }],
  };

  if (user.role === 'student') {
    const profile = await StudentProfile.findOne({ userId: user.id }).select('department program batch').lean();
    filter.$and.push(
      targets('departments', profile?.department),
      targets('programs', profile?.program),
      targets('batches', profile?.batch)
    );
  }
  return filter;
}

export function createAnnouncement(userId, input) {
  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw validationError('expiresAt', 'expiresAt must be in the future');
  }
  return Announcement.create({ ...input, publishedBy: userId });
}

export async function listAnnouncements(user, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = await visibilityFilter(user, query);
  if (query.category) filter.category = query.category;

  const [items, total] = await Promise.all([
    Announcement.find(filter).sort({ publishedAt: -1, _id: 1 }).skip(skip).limit(limit).populate(POPULATE),
    Announcement.countDocuments(filter),
  ]);
  return paginated(items, total, { page, limit });
}

export async function getAnnouncement(id, user) {
  const filter = await visibilityFilter(user, { status: 'active' });
  const scope = user.role === 'coordinator' || user.role === 'dev' ? { _id: id } : { ...filter, _id: id };
  const announcement = await Announcement.findOne(scope).populate(POPULATE);
  if (!announcement) throw ApiError.notFound('Announcement not found');
  return announcement;
}

export async function updateAnnouncement(id, input) {
  const announcement = await Announcement.findById(id);
  if (!announcement || announcement.isArchived) throw ApiError.notFound('Announcement not found');
  if (input.expiresAt && input.expiresAt <= new Date()) {
    throw validationError('expiresAt', 'expiresAt must be in the future');
  }
  announcement.set(input);
  await announcement.save();
  return announcement;
}

export async function archiveAnnouncement(id) {
  const announcement = await Announcement.findById(id);
  if (!announcement || announcement.isArchived) throw ApiError.notFound('Announcement not found');
  announcement.isArchived = true;
  await announcement.save();
  return announcement;
}