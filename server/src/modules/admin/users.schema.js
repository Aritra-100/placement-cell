export const createUserSchema = {
  name: { type: 'string', required: true, minLength: 2, maxLength: 50 },
  email: { type: 'email', required: true, maxLength: 100 },
  password: {
    type: 'string',
    required: true,
    minLength: 8,
    maxLength: 72,
    pattern: /^(?=.*[A-Za-z])(?=.*\d).+$/,
    patternMessage: 'password must contain at least one letter and one number',
  },
  role: { type: 'string', required: true, enum: ['coordinator'] },
};

export const listUsersSchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 100 },
  role: { type: 'string', enum: ['student', 'recruiter', 'coordinator', 'dev'] },
  status: { type: 'string', enum: ['active', 'disabled'] },
  search: { type: 'string', maxLength: 100 },
};

export const userIdParamSchema = {
  id: { type: 'objectId', required: true },
};

export const userStatusSchema = {
  status: { type: 'string', required: true, enum: ['active', 'disabled'] },
};