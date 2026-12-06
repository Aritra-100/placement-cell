export const jobParamSchema = {
  jobId: { type: 'objectId', required: true },
};

export const jobStudentParamSchema = {
  jobId: { type: 'objectId', required: true },
  profileId: { type: 'objectId', required: true },
};