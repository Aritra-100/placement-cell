import mongoose from "mongoose";
import { BUG_CATEGORIES, BUG_SEVERITY, BUG_STATUS } from "./bugs.constants.js";

const bugSchema = new mongoose.Schema(
    {
        reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        reportedRole: { type: String, maxLength: 20 },
        
        title: { type: String, required: true, trim: true, minLength: 5, maxLength: 150 },
        description: { type: String, required: true, trim: true, minLength: 10, maxLength: 3000 },
        category: { type: String, enum: BUG_CATEGORIES, default: 'other' },
        severity: { type: String, enum: BUG_SEVERITY, default: 'medium' },
        
        status: { type: String, enum: BUG_STATUS, default: 'reported' },
        assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        resolution: { type: String, trim: true, maxLength: 2000 },
        resolvedAt: Date,
    },
    { timestamps: true },
);

bugSchema.index({ status: 1, severity: 1, createdAt: -1 });

bugSchema.set('toJSON', {
    transform: (doc, ret) => {
        ret.id = ret_.id;
        delete ret._id;
        delete ret.__v;
        return ret;
    },
});

export const Bug = mongoose.model('Bug', bugSchema);