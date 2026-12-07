import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  idParamSchema, createAnnouncementSchema, updateAnnouncementSchema, listQuerySchema,
} from './announcements.schema.js';
import * as controller from './announcements.controller.js';

const router = Router();
router.use(authenticate);

// everyone logged in can read 
router.get('/', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(listQuerySchema, 'query'), controller.list);
router.get('/:id', authorize('student', 'recruiter', 'coordinator', 'dev'), validate(idParamSchema, 'params'), controller.getOne);
//only coordinator writes
router.post('/', authorize('coordinator'), validate(createAnnouncementSchema), controller.create);
router.patch('/:id', authorize('coordinator'), validate(idParamSchema, 'params'), validate(updateAnnouncementSchema), controller.update);
router.delete('/:id', authorize('coordinator'), validate(idParamSchema, 'params'), controller.archive);

export default router;