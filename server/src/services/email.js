import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

export const isEmailConfigured = () => Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      secure: Number(env.SMTP_PORT) === 465, // 465 = SSL, 587 = STARTTLS
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, text, html }) {
  if (typeof to !== 'string' || !EMAIL.test(to)) throw new Error('A single valid recipient address is required');
  if (typeof subject !== 'string' || !subject.trim() || /[\r\n]/.test(subject)) throw new Error('A one-line subject is required');
  if (!text && !html) throw new Error('Email content is required');

  if (!isEmailConfigured()) {
    logger.warn({ to, subject }, 'SMTP is not configured, email skipped');
    return { status: 'skipped' };
  }

  try {
    await getTransporter().sendMail({ from: env.SMTP_FROM || env.SMTP_USER, to, subject: subject.trim(), text, html });
    return { status: 'sent' };
  } catch (err) {
    logger.error({ err, to, subject }, 'Email delivery failed');
    return { status: 'failed' };
  }
}

export async function verifyEmailConnection() {
  if (!isEmailConfigured()) return { status: 'skipped' };
  try {
    await getTransporter().verify();
    return { status: 'ok' };
  } catch (err) {
    return { status: 'failed', message: err.message };
  }
}