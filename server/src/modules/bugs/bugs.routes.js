import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { idParamSchema, createBugSchema, updateBugSchema, listMineSchema, listAllSchema } from './bugs.schema.js';
import * as controller from './bugs.controller.js';

const router = Router();
router.use(authenticate);

// anyone logged in can report a bug
router.post('/', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(createBugSchema), controller.create);
router.get('/mine', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(listMineSchema, 'query'), controller.listMine);

// the dev team handles all reports
router.get('/', authorize('dev'), validate(listAllSchema, 'query'), controller.listAll);
router.get('/:id', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(idParamSchema, 'params'), controller.getOne);
router.patch('/:id', authorize('dev'), validate(idParamSchema, 'params'), validate(updateBugSchema), controller.update);

export default router;