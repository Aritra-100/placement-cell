import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { recentQuerySchema } from './admin.schema.js';
import * as controller from './admin.controller.js';

const router = Router();

// coordinator runs the placement cell; dev may also view the numbers
router.use(authenticate, authorize('coordinator', 'dev'));

router.get('/dashboard', controller.getDashboardStatistics);
router.get('/recent-applications', validate(recentQuerySchema, 'query'), controller.getRecentApplications);

export default router;