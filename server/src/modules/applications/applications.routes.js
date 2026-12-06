import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  idParamSchema, jobParamSchema, createApplicationSchema,
  listMineSchema, listForJobSchema, updateStatusSchema,
} from './applications.schema.js';
import * as controller from './applications.controller.js';

const router = Router();
router.use(authenticate);

router.post('/', authorize('student'), validate(createApplicationSchema), controller.create);

router.get('/mine', authorize('student'), validate(listMineSchema, 'query'), controller.listMine);
router.get('/job/:jobId', authorize('recruiter', 'coordinator', 'dev'), validate(jobParamSchema, 'params'), validate(listForJobSchema, 'query'), controller.listForJob);

router.get('/:id', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(idParamSchema, 'params'), controller.getOne);
router.patch('/:id/status', authorize('recruiter', 'coordinator'), validate(idParamSchema, 'params'), validate(updateStatusSchema), controller.updateStatus);
router.post('/:id/withdraw', authorize('student'), validate(idParamSchema, 'params'), controller.withdraw);

export default router;