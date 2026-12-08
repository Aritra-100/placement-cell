import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const SERVER_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const UPLOAD_ROOT = path.resolve(SERVER_ROOT, env.UPLOAD_DIR || 'uploads');

// Only these folders exist. caller never chooses its own path.
const FOLDERS = new Set(['resumes', 'documents']);

function folderPath(folder) {
  if (!FOLDERS.has(folder)) throw new Error(`Unknown storage folder: ${folder}`);
  return path.join(UPLOAD_ROOT, folder);
}

export async function saveFile(folder, buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new Error('A non-empty file buffer is required');
  if (!/^[a-z0-9]{2,5}$/.test(ext)) throw new Error('Invalid file extension');
  const dir = folderPath(folder);
  await fs.mkdir(dir, { recursive: true });
  const key = `${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(path.join(dir, key), buffer, { flag: 'wx' });
  return key;
}

export function filePath(folder, key) {
  return path.join(folderPath(folder), path.basename(key)); // basename blocks ../ tricks
}

export async function fileExists(folder, key) {
  try {
    await fs.access(filePath(folder, key));
    return true;
  } catch {
    return false;
  }
}

export async function deleteFile(folder, key) {
  await fs.rm(filePath(folder, key), { force: true });
}

// Resume helpers
export const saveResumeFile = (buffer, ext) => saveFile('resumes', buffer, ext);
export const resumePath = (key) => filePath('resumes', key);
export const resumeExists = (key) => fileExists('resumes', key);
export const deleteResumeFile = (key) => deleteFile('resumes', key);