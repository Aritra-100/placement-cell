import mongoose from 'mongoose';
import { APPLICATION_STATUS } from './applications.constants.js';

const applicationSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // the student's USER id
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },

    coverLetter: { type: String, trim: true, maxlength: 2000, default: '' },
    resume: { key: String, originalName: String }, // copied from the profile when applying

    status: { type: String, enum: APPLICATION_STATUS, default: 'applied' },
    statusHistory: [
      {
        _id: false,
        status: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String, maxlength: 300 },
        at: { type: Date, default: Date.now },
      },
    ],
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, studentId: 1 }, { unique: true });
applicationSchema.index({ jobId: 1, status: 1 });

applicationSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    if (ret.resume) delete ret.resume.key;
    return ret;
  },
});

export const Application = mongoose.model('Application', applicationSchema);