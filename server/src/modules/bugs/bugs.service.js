import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import { User } from '../auth/auth.model.js';
import { Bug } from './bugs.model.js';
import { BUG_TRANSITIONS } from './bugs.constants.js';

function fail(field, message) {
  return ApiError.validation('Validation failed', { details: [{ field, message }] });
}

export function createBug(user, input) {
  return Bug.create({ ...input, reportedBy: user.id, reporterRole: user.role });
}

async function list(filter, query, populate) {
  const { page, limit, skip } = parsePagination(query);
  const [items, total] = await Promise.all([
    Bug.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit).populate(populate),
    Bug.countDocuments(filter),
  ]);
  return paginated(items, total, { page, limit });
}

//See bug report
export function listMine(userId, query) {
  const filter = { reportedBy: userId };
  if (query.status) filter.status = query.status;
  return list(filter, query, { path: 'assignedTo', select: 'name' });
}

export function listAll(query) {
  const filter = {};
  for (const key of ['status', 'severity', 'category', 'assignedTo']) {
    if (query[key] !== undefined) filter[key] = query[key];
  }
  return list(filter, query, [
    { path: 'reportedBy', select: 'name email role' },
    { path: 'assignedTo', select: 'name' },
  ]);
}

export async function getBug(id, user) {
  const bug = await Bug.findById(id)
    .populate('reportedBy', 'name email role')
    .populate('assignedTo', 'name');
  if (!bug) throw ApiError.notFound('Bug report not found');
  const isOwner = String(bug.reportedBy?._id ?? bug.reportedBy) === String(user.id);
  if (user.role !== 'dev' && !isOwner) throw ApiError.notFound('Bug report not found');
  return bug;
}

export async function updateBug(id, input) {
  const bug = await Bug.findById(id);
  if (!bug) throw ApiError.notFound('Bug report not found');

  if (input.assignedTo) {
    const dev = await User.findOne({ _id: input.assignedTo, role: 'dev' }).select('_id').lean();
    if (!dev) throw fail('assignedTo', 'assignedTo must be a dev user');
    bug.assignedTo = dev._id;
  }

  if (input.status && input.status !== bug.status) {
    if (!(BUG_TRANSITIONS[bug.status] || []).includes(input.status)) {
      throw ApiError.conflict(`Cannot change status from ${bug.status} to ${input.status}`, { code: 'INVALID_TRANSITION' });
    }
    if (input.status === 'resolved' && !(input.resolution || bug.resolution)) {
      throw fail('resolution', 'resolution is required when resolving a bug');
    }
    bug.status = input.status;
    bug.resolvedAt = input.status === 'resolved' ? new Date() : undefined;
  }

  if (input.severity) bug.severity = input.severity;
  if (input.category) bug.category = input.category;
  if (input.resolution) bug.resolution = input.resolution;

  await bug.save();
  return bug;
}