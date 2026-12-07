import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import '../auth/auth.model.js'; 
import { AuditLog } from './audit.model.js';

const GENESIS = 'GENESIS';
const secret = () => process.env.AUDIT_SECRET || env.JWT_REFRESH_SECRET;

function cleanMeta(meta) {
  if (!meta || typeof meta !== 'object') return undefined;
  const out = {};
  for (const key of Object.keys(meta).sort().slice(0, 10)) {
    const v = meta[key];
    if (typeof v === 'string') out[key] = v.slice(0, 200);
    else if (typeof v === 'number' || typeof v === 'boolean') out[key] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

function payload(d) {
  return JSON.stringify([
    d.seq,
    d.actorId ? String(d.actorId) : '',
    d.actorRole || '',
    d.action,
    d.entityType,
    d.entityId || '',
    d.summary,
    d.ip || '',
    new Date(d.createdAt).toISOString(),
    d.meta ? JSON.stringify(Object.entries(d.meta).sort(([a], [b]) => (a < b ? -1 : 1))) : '',
  ]);
}

const hashOf = (prevHash, d) => crypto.createHmac('sha256', secret()).update(prevHash).update(payload(d)).digest('hex');

let queue = Promise.resolve();

async function append(entry) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const last = await AuditLog.findOne().sort({ seq: -1 }).select('seq hash').lean();
    const doc = { ...entry, seq: (last?.seq ?? 0) + 1, createdAt: new Date() };
    const prevHash = last?.hash ?? GENESIS;
    try {
      return await AuditLog.create({ ...doc, prevHash, hash: hashOf(prevHash, doc) });
    } catch (err) {
      if (err.code !== 11000) throw err; 
    }
  }
  throw new Error('Could not write the audit log');
}

/**
 * Call after something important happens:
 *   await recordAudit(req, { action: 'job.approved', entityType: 'Job', entityId: job.id, summary: '...' })
 * A failure here is logged but never breaks the request that has already succeeded.
 */
export function recordAudit(req, { action, entityType, entityId, summary, meta }) {
  const entry = {
    actorId: req.user?.id,
    actorRole: req.user?.role,
    action,
    entityType,
    entityId: entityId ? String(entityId) : undefined,
    summary: String(summary).slice(0, 300),
    meta: cleanMeta(meta),
    ip: req.ip,
  };
  const run = queue.then(() => append(entry));
  queue = run.catch(() => {});
  return run.catch((err) => {
    logger.error({ err, action }, 'Audit log write failed');
  });
}

export async function listLogs(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  for (const key of ['actorId', 'action', 'entityType', 'entityId']) {
    if (query[key] !== undefined) filter[key] = query[key];
  }
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = query.from;
    if (query.to) filter.createdAt.$lte = query.to;
  }
  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort({ seq: -1 }).skip(skip).limit(limit).populate('actorId', 'name'),
    AuditLog.countDocuments(filter),
  ]);
  return paginated(items, total, { page, limit });
}

export async function getLog(id) {
  const log = await AuditLog.findById(id).populate('actorId', 'name');
  if (!log) throw ApiError.notFound('Audit log not found');
  return log;
}

export async function verifyChain() {
  let expectedSeq = 1;
  let prevHash = GENESIS;
  let checked = 0;

  for await (const d of AuditLog.find().sort({ seq: 1 }).lean().cursor()) {
    let reason = null;
    if (d.seq !== expectedSeq) reason = 'a record is missing';
    else if (d.prevHash !== prevHash) reason = 'the link to the previous record is broken';
    else if (d.hash !== hashOf(d.prevHash, d)) reason = 'the record content was changed';
    if (reason) return { valid: false, checked, brokenAtSeq: d.seq, reason };

    prevHash = d.hash;
    expectedSeq += 1;
    checked += 1;
  }
  return { valid: true, checked, brokenAtSeq: null, reason: null };
}