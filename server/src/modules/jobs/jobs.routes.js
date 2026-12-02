import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { requireApprovedCompany } from '../recruiters/requireApprovedCompany.js';
import {
  idParamSchema, createJobSchema, updateJobSchema,
  listOpenSchema, listMineSchema, listAllSchema, approvalSchema,
} from './jobs.schema.js';
import * as controller from './jobs.controller.js';

const router = Router();
router.use(authenticate);

router.get('/open', authorize('student'), validate(listOpenSchema, 'query'), controller.listOpen);
router.get('/mine', authorize('recruiter'), requireApprovedCompany, validate(listMineSchema, 'query'), controller.listMine);

router.post('/', authorize('recruiter'), requireApprovedCompany, validate(createJobSchema), controller.create);
router.get('/', authorize('coordinator', 'dev'), validate(listAllSchema, 'query'), controller.listAll);

router.get('/:id', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(idParamSchema, 'params'), controller.getOne);
router.patch('/:id', authorize('recruiter'), requireApprovedCompany, validate(idParamSchema, 'params'), validate(updateJobSchema), controller.update);
router.post('/:id/close', authorize('recruiter'), requireApprovedCompany, validate(idParamSchema, 'params'), controller.close);
router.patch('/:id/approval', authorize('coordinator'), validate(idParamSchema, 'params'), validate(approvalSchema), controller.setApproval);

export default router;
