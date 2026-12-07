import mongoose from "mongoose";
import { DEPARTMENTS, PROGRAMS } from '../students/students.constants.js';
import { CATEGORIES, AUDIENCES } from "./announcements.constants.js";

const announcementSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, minLength: 3, maxLength: 150 },
        body: { type: String, required: true, trim: true, minLength: 1, maxLength: 5000 },
        category: { type: String, enum: CATEGORIES, default: 'general' },
        audience: { type: String, enum: AUDIENCES, default: 'all' },
        departments: { type: [{ type: String, enum: DEPARTMENTS }], default: [] },
        programs: { type: [{ type: String, enum: PROGRAMS }], default: [] },
        batches: { type: [Number], default: false },
        publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', requires: true },
        publishedAt: { type: Date, default: Date.now },
        expiresAt: { type: Date },
        isArchived: { type: Boolean, default: false },
    },
    { timestamps: true }
);

announcementSchema.index({ isArchived: 1, audience: 1, publishedAt: -1 });

announcementSchema.set('toJSON', {
    transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    },
});

export const Announcement = mongoose.model('Announcement', announcementSchema);