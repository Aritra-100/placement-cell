import bcrypt from 'bcrypt';
import { ApiError } from '../../utils/APIError.js';
import { env } from '../../config/env.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import { User } from '../auth/auth.model.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function createUser({ name, email, password, role }) {
  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists');
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_COST);
  return User.create({ name, email, passwordHash, role });
}

export async function listUsers(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.status) filter.status = query.status;
  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return paginated(items, total, { page, limit });
}

export async function setUserStatus(id, actorId, { status }) {
  if (String(id) === String(actorId)) throw ApiError.conflict('You cannot change your own account status', { code: 'SELF_CHANGE' });
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  if (user.role === 'dev') throw ApiError.forbidden('Developer accounts cannot be changed here');
  user.status = status;
  await user.save();
  return user;
}