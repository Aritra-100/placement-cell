import webpush from 'web-push';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export const isPushConfigured = () => Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

if (isPushConfigured()) {
  webpush.setVapidDetails(env.VAPID_SUBJECT || 'mailto:admin@example.com', env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
}

/**
 * Returns { status: 'sent' | 'expired' | 'skipped' | 'failed' } and never throws for delivery problems.
 */
export async function sendPushNotification(subscription, payload) {
  if (!subscription?.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
    throw new Error('Invalid push subscription');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('A valid notification payload is required');
  }
  const body = JSON.stringify(payload);
  if (Buffer.byteLength(body) > 3500) throw new Error('Push payload is too large (limit about 4 KB)');

  if (!isPushConfigured()) return { status: 'skipped' };

  try {
    await webpush.sendNotification(subscription, body, { TTL: 24 * 60 * 60 });
    return { status: 'sent' };
  } catch (err) {
    if (err.statusCode === 404 || err.statusCode === 410) return { status: 'expired' };
    logger.error({ statusCode: err.statusCode, message: err.message }, 'Push delivery failed');
    return { status: 'failed' };
  }
}