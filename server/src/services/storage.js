import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const SERVER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const RESUME_DIR = path.resolve(SERVER_ROOT, env.UPLOAD_DIR || 'uploads', 'resumes');

export async function saveResumeFile(buffer, ext) {
  await fs.mkdir(RESUME_DIR, { recursive: true });
  const key = `${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(path.join(RESUME_DIR, key), buffer, { flag: 'wx' });
  return key;
}

export function resumePath(key) {
  return path.join(RESUME_DIR, path.basename(key)); 
}

export async function resumeExists(key) {
  try {
    await fs.access(resumePath(key));
    return true;
  } catch {
    return false;
  }
}

export async function deleteResumeFile(key) {
  await fs.rm(resumePath(key), { force: true });
}