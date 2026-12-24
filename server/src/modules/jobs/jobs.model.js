import mongoose from 'mongoose';
import { DEPARTMENTS, PROGRAMS } from '../students/students.constants.js';
import { JOB_TYPES, JOB_STATUS, WORK_MODES } from './jobs.constants.js';

const jobSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 20, maxlength: 5000 },
    location: { type: String, trim: true, maxlength: 100 },
    jobType: { type: String, enum: JOB_TYPES, required: true },
    ctcLpa: { type: Number, min: 0, max: 500 },
    stipendMonthly: { type: Number, min: 0, max: 1000000 },
    openings: { type: Number, default: 1, min: 1, max: 1000 },

    // shown on the job card and detail page
    workMode: { type: String, enum: WORK_MODES, default: 'onsite' },
    durationMonths: { type: Number, min: 1, max: 60 },
    skills: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    perks: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
    rounds: { type: [{ type: String, trim: true, maxlength: 100 }], default: [] }, // selection process, in order
    deadline: { type: Date, required: true },

    eligibility: {
      departments: { type: [{ type: String, enum: DEPARTMENTS }], default: [] },
      programs: { type: [{ type: String, enum: PROGRAMS }], default: [] },
      batches: { type: [Number], default: [] },
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
      maxActiveBacklogs: { type: Number, min: 0 },
    },

    status: { type: String, enum: JOB_STATUS, default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    reviewNote: { type: String, maxlength: 300 },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, deadline: 1 });

jobSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Job = mongoose.model('Job', jobSchema);