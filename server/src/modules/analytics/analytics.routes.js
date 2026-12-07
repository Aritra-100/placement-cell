import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { batchQuerySchema, topCompaniesQuerySchema } from './analytics.schema.js';
import * as controller from './analytics.controller.js';

const router = Router();

router.use(authenticate, authorize('coordinator', 'dev'));

router.get('/placements', validate(batchQuerySchema, 'query'), controller.placements);
router.get('/departments', validate(batchQuerySchema, 'query'), controller.departments);
router.get('/applications', controller.applications);
router.get('/top-companies', validate(topCompaniesQuerySchema, 'query'), controller.topCompanies);

export default router;