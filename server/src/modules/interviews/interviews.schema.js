import { INTERVIEW_MODES, INTERVIEW_STATUS, INTERVIEW_RESULTS } from './interviews.constants.js';

export const idParamSchema = { id: { type: 'objectId', required: true } };

const fields = {
  scheduledAt: { type: 'date' },
  durationMin: { type: 'number', integer: true, min: 15, max: 480 },
  mode: { type: 'string', enum: INTERVIEW_MODES },
  location: { type: 'string', maxLength: 200 },
  meetingLink: { type: 'string', maxLength: 300, pattern: /^https:\/\/\S+$/i, patternMessage: 'meetingLink must start with https://' },
};

export const createInterviewSchema = {
  applicationId: { type: 'objectId', required: true },
  round: { type: 'number', integer: true, min: 1, max: 10, default: 1 },
  ...fields,
  scheduledAt: { type: 'date', required: true },
  mode: { type: 'string', enum: INTERVIEW_MODES, required: true },
};

export const updateInterviewSchema = { ...fields };

export const outcomeSchema = {
  result: { type: 'string', required: true, enum: INTERVIEW_RESULTS.filter((r) => r !== 'pending') },
  feedback: { type: 'string', maxLength: 2000 },
};

export const listQuerySchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
  status: { type: 'string', enum: INTERVIEW_STATUS },
  jobId: { type: 'objectId' },
  applicationId: { type: 'objectId' },
};