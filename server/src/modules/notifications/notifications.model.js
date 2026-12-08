import mongoose from 'mongoose';
import { NOTIFICATION_TYPES, RELATED_TYPES } from './notifications.constants.js';

const notificationSchema = new mongoose.Schema(
  {
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, default: 'general' },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 500 },

    // what the notification is about
    relatedType: { type: String, enum: RELATED_TYPES },
    relatedId: { type: mongoose.Schema.Types.ObjectId },

    readAt: { type: Date }, // empty = unread
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ recipientId: 1, readAt: 1, createdAt: -1 });
// old notifications deleted after 90 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

notificationSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.isRead = Boolean(ret.readAt);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Notification = mongoose.model('Notification', notificationSchema);