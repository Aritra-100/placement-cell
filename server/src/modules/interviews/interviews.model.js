import mongoose from "mongoose";
import { INTERVIEW_MODES, INTERVIEW_RESULTS, INTERVIEW_STATUS } from "./interviews.constants.js";

const interviewSchema = new mongoose.Schema(
  {
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // the student's USER id
    scheduledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    round: { type: Number, default: 1, min: 1, max: 10 },
    scheduledAt: { type: Date, required: true },
    durationMin: { type: Number, default: 60, min: 15, max: 480 },
    mode: { type: String, enum: INTERVIEW_MODES, required: true },
    location: { type: String, trim: true, maxlength: 200 },
    meetingLink: { type: String, trim: true, maxlength: 300 },
    rescheduleCount: { type: Number, default: 0 },

    status: { type: String, enum: INTERVIEW_STATUS, default: 'scheduled' },
    result: { type: String, enum: INTERVIEW_RESULTS, default: 'pending' },
    feedback: { type: String, trim: true, maxlength: 2000 }, 
  },
  { timestamps: true }
);

// one ACTIVE interview per application and round and no more
interviewSchema.index(
  { applicationId: 1, round: 1 },
  { unique: true, partialFilterExpression: { status: 'scheduled' } }
);
interviewSchema.index({ studentId: 1, scheduledAt: 1 });

interviewSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Interview = mongoose.model('Interview', interviewSchema);