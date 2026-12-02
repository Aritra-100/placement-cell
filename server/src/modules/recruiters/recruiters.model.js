import mongoose from 'mongoose';
import { COMPANY_STATUS } from './recruiters.constants.js';

const toJSON = {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    nameKey: { type: String, required: true, unique: true }, // lower-case name: blocks duplicates
    website: { type: String, trim: true, maxlength: 200 },
    industry: { type: String, trim: true, maxlength: 100 },
    location: { type: String, trim: true, maxlength: 100 },
    status: { type: String, enum: COMPANY_STATUS, default: 'pending', index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    reviewNote: { type: String, maxlength: 300 },
  },
  { timestamps: true }
);
companySchema.set('toJSON', toJSON);

const recruiterSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    phone: { type: String, trim: true, maxlength: 20 },
    designation: { type: String, trim: true, maxlength: 100 },
  },
  { timestamps: true }
);
recruiterSchema.set('toJSON', toJSON);

export const Company = mongoose.model('Company', companySchema);
export const Recruiter = mongoose.model('Recruiter', recruiterSchema);
