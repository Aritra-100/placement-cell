import mongoose from 'mongoose';
import { DEPARTMENTS, PROGRAMS } from './students.constants.js';

const studentProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    studentId: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 10 },
    phone: { type: String, trim: true, maxlength: 15 },
    address: { type: String, trim: true, maxlength: 200 },
    dateOfBirth: Date,
    institution: { type: String, required: true, trim: true, maxlength: 100 },

    // used by jobs eligibility (replaces the old `branch` field)
    department: { type: String, required: true, enum: DEPARTMENTS },
    program: { type: String, required: true, enum: PROGRAMS },
    batch: { type: Number, required: true, min: 2000, max: 2100 }, // graduation year

    year: { type: Number, required: true, min: 1, max: 6 },
    cgpa: { type: Number, required: true, min: 0, max: 10 },
    backlogs: { type: Number, min: 0, default: 0 },
    skills: [{ type: String, trim: true, maxlength: 40 }],
    courses: [{ type: String, trim: true, maxlength: 40 }],
    certifications: [{ type: String, trim: true, maxlength: 40 }],

    // set by the coordinator, never by the student
    placementStatus: { type: String, enum: ['not_placed', 'placed', 'ineligible'], default: 'not_placed' },

    resume: {
      key: String,
      originalName: String,
      mime: String,
      size: Number,
      scanStatus: { type: String, enum: ['clean', 'skipped'] },
      uploadedAt: Date,
    },

    verification: {
      status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
      verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      verifiedAt: Date,
      remarks: { type: String, maxlength: 300 },
    },
  },
  { timestamps: true }
);

studentProfileSchema.index({ 'verification.status': 1 });
studentProfileSchema.index({ department: 1, batch: 1 });

studentProfileSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    if (ret.resume) delete ret.resume.key; // internal file name stays private
    return ret;
  },
});

export const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);