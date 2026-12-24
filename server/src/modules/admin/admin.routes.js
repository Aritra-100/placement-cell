import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { recentQuerySchema } from './admin.schema.js';
import * as controller from './admin.controller.js';

import * as users from './users.controller.js';
import { createUserSchema, listUsersSchema, userIdParamSchema, userStatusSchema } from './users.schema.js';
const router = Router();

router.use(authenticate, authorize('coordinator', 'dev'));

router.get('/dashboard', controller.getDashboardStatistics);
router.get('/recent-applications', validate(recentQuerySchema, 'query'), controller.getRecentApplications);

router.post('/users', authorize('coordinator'), validate(createUserSchema), users.create);
router.get('/users', authorize('coordinator'), validate(listUsersSchema, 'query'), users.list);
router.patch('/users/:id/status', authorize('coordinator'), validate(userIdParamSchema, 'params'), validate(userStatusSchema), users.setStatus);

export default router;