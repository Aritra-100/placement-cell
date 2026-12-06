import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { jobParamSchema, jobStudentParamSchema } from './eligibility.schema.js';
import * as controller from './eligibility.controller.js';

const router = Router();
router.use(authenticate);

// student: "can I apply to this job?"
router.get('/jobs/:jobId', authorize('student'), validate(jobParamSchema, 'params'), controller.checkMine);

// coordinator: check any student profile against any job
router.get('/jobs/:jobId/students/:profileId', authorize('coordinator'), validate(jobStudentParamSchema, 'params'), controller.checkStudent);

export default router;