import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  idParamSchema, createInterviewSchema, updateInterviewSchema,
  outcomeSchema, listQuerySchema,
} from './interviews.schema.js';
import * as controller from './interviews.controller.js';

const router = Router();
router.use(authenticate);

router.post('/', authorize('recruiter', 'coordinator'), validate(createInterviewSchema), controller.create);
router.get('/', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(listQuerySchema, 'query'), controller.list);

router.get('/:id', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(idParamSchema, 'params'), controller.getOne);
router.patch('/:id', authorize('recruiter', 'coordinator'), validate(idParamSchema, 'params'), validate(updateInterviewSchema), controller.update);
router.post('/:id/cancel', authorize('recruiter', 'coordinator'), validate(idParamSchema, 'params'), controller.cancel);
router.post('/:id/outcome', authorize('recruiter', 'coordinator'), validate(idParamSchema, 'params'), validate(outcomeSchema), controller.outcome);

export default router;